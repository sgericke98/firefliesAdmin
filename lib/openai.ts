import OpenAI from 'openai'
import { MeetingAnalysis } from '@/types'

export interface SentimentResult {
  label: "positive" | "neutral" | "negative" | "mixed"
  score: number
  explanation: string
}

// Legacy simple sentiment analysis (kept for backwards compatibility)
export async function analyzeClientSentiment(transcript: string): Promise<SentimentResult> {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  })

  const prompt = `Analyze the sentiment of the following meeting transcript. 
  Return a valid JSON object (no markdown formatting) with the following fields:
  - label: "positive", "neutral", "negative", or "mixed"
  - score: a number between -1 (negative) and 1 (positive)
  - explanation: a brief explanation of the sentiment
  
  Transcript:
  ${transcript.substring(0, 15000)}` 

  const completion = await openai.chat.completions.create({
    messages: [{ role: "user", content: prompt }],
    model: "gpt-4o-mini",
    response_format: { type: "json_object" }
  })

  const content = completion.choices[0].message.content
  if (!content) throw new Error("No content from OpenAI")

  return JSON.parse(content) as SentimentResult
}

// Full TechTorch meeting analysis
const ANALYSIS_PROMPT = `You are an expert meeting-analysis system.

Analyze the following meeting transcript. Then produce a detailed, structured assessment following all steps below.

1. Overall Sentiment Toward TechTorch's Work

Evaluate ONLY the sentiment expressed by the client team / external stakeholders toward TechTorch and its work.

Sentiment must be evidence-based and reflect tone, word choice, reactions, and implied attitudes.

Give a score from 1 to 100:

1 = extremely positive ("TechTorch is great, we are very happy")

100 = extremely negative ("TechTorch is disappointing, we wish we weren't working with them")

Provide a 2–3 sentence justification.

2. Quotes Indicating Approval / Satisfaction

Extract verbatim quotes (no paraphrasing) that show:

approval

praise

appreciation

confidence in TechTorch

satisfaction with deliverables

3. Quotes Indicating Disapproval, Concern, or Challenges

Extract verbatim quotes that show:

dissatisfaction

frustration

doubts

negative sentiment

feature gaps framed as disappointment

critical tone

If the quote is not truly negative, but could be interpreted as a weak signal, mark it as "Soft signal".

4. Classification of Issues Raised

For every complaint/concern, classify it as:

UX issue

Missing feature

Unclear expectations

Misalignment

Process issue

Data issue

Roadblocks / blockers

Output a clean list.

5. Risk Assessment

Based on the transcript, rate relationship risk from 1–5:

1 = No risk

5 = High risk / project at danger

Provide a brief explanation.

6. Expected Next Steps

Based on the transcript, list the top actions TechTorch should take to maintain or improve sentiment.

Return a valid JSON object with this exact structure:
{
  "sentiment": {
    "score": <number 1-100>,
    "justification": "<2-3 sentence explanation>"
  },
  "approvalQuotes": ["<verbatim quote 1>", "<verbatim quote 2>", ...],
  "disapprovalQuotes": [
    { "quote": "<verbatim quote>", "isSoftSignal": <true|false> },
    ...
  ],
  "issues": [
    { "type": "<issue type>", "description": "<brief description>" },
    ...
  ],
  "riskAssessment": {
    "score": <number 1-5>,
    "explanation": "<brief explanation>"
  },
  "nextSteps": ["<action 1>", "<action 2>", ...]
}

If no quotes or issues are found for a category, return an empty array [].

TRANSCRIPT:`

export async function analyzeMeetingFull(transcript: string): Promise<MeetingAnalysis> {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  })

  // Use up to 25k chars for better context
  const truncatedTranscript = transcript.substring(0, 25000)

  const completion = await openai.chat.completions.create({
    messages: [
      { 
        role: "system", 
        content: "You are an expert meeting analyst. Always respond with valid JSON matching the requested structure exactly." 
      },
      { 
        role: "user", 
        content: `${ANALYSIS_PROMPT}\n\n${truncatedTranscript}` 
      }
    ],
    model: "gpt-4o",
    response_format: { type: "json_object" },
    temperature: 0.3 // Lower temperature for more consistent structured output
  })

  const content = completion.choices[0].message.content
  if (!content) throw new Error("No content from OpenAI")

  const parsed = JSON.parse(content)
  
  // Validate and normalize the response
  const analysis: MeetingAnalysis = {
    sentiment: {
      score: Math.min(100, Math.max(1, parsed.sentiment?.score ?? 50)),
      justification: parsed.sentiment?.justification ?? "No justification provided"
    },
    approvalQuotes: Array.isArray(parsed.approvalQuotes) ? parsed.approvalQuotes : [],
    disapprovalQuotes: Array.isArray(parsed.disapprovalQuotes) 
      ? parsed.disapprovalQuotes.map((q: any) => ({
          quote: typeof q === 'string' ? q : q.quote ?? '',
          isSoftSignal: typeof q === 'object' ? !!q.isSoftSignal : false
        }))
      : [],
    issues: Array.isArray(parsed.issues) 
      ? parsed.issues.map((i: any) => ({
          type: i.type ?? 'Process issue',
          description: i.description ?? ''
        }))
      : [],
    riskAssessment: {
      score: Math.min(5, Math.max(1, parsed.riskAssessment?.score ?? 1)),
      explanation: parsed.riskAssessment?.explanation ?? "No explanation provided"
    },
    nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps : []
  }

  return analysis
}

