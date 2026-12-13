/**
 * Sequenzy Email Provider
 *
 * Transactional and lifecycle email platform for SaaS applications.
 * https://www.sequenzy.com
 *
 * To use this provider:
 * 1. Set environment variables:
 *    - SEQUENZY_API_KEY: Your Sequenzy workspace API key (seq_live_...)
 * 2. Set EMAIL_PROVIDER=sequenzy in your .env
 *
 * To remove this provider if not needed:
 * 1. Delete this file
 * 2. Remove it from providers/index.ts and types.ts
 * 3. Remove SEQUENZY_API_KEY from src/config/env.ts and your .env
 */

import { env } from '@/config/env'
import type { EmailProvider, ProcessedEmailData, SendEmailResult } from '../types'
import { hasNonEmpty } from '../utils'

export const SEQUENZY_SEND_URL = 'https://api.sequenzy.com/api/v1/transactional/send'

type FetchFn = typeof fetch

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function extractAddress(raw: string): string {
  const match = raw.match(/<([^>]+)>/)
  return (match ? match[1] : raw).trim()
}

export async function sendWithSequenzy(
  apiKey: string,
  data: ProcessedEmailData,
  fetchImpl: FetchFn = fetch
): Promise<SendEmailResult> {
  const recipients = (Array.isArray(data.to) ? data.to : [data.to])
    .map(extractAddress)
    .filter(Boolean)

  if (recipients.length === 0) {
    throw new Error('Sequenzy requires at least one recipient email address')
  }

  const body = data.html || (data.text ? `<pre>${escapeHtml(data.text)}</pre>` : '')

  const payload: Record<string, unknown> = {
    to: recipients.length === 1 ? recipients[0] : recipients,
    subject: data.subject,
    body,
    from: data.senderEmail,
  }

  if (data.replyTo) {
    payload.replyTo = data.replyTo
  }

  if (data.attachments && data.attachments.length > 0) {
    payload.attachments = data.attachments.map((attachment) => ({
      filename: attachment.filename,
      content: Buffer.isBuffer(attachment.content)
        ? attachment.content.toString('base64')
        : Buffer.from(attachment.content).toString('base64'),
      contentType: attachment.contentType,
    }))
  }

  if (data.headers && Object.keys(data.headers).length > 0) {
    payload.headers = data.headers
  }

  const response = await fetchImpl(SEQUENZY_SEND_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  let parsed: { success?: boolean; emailSendId?: string; error?: string } | null = null
  try {
    parsed = (await response.json()) as {
      success?: boolean
      emailSendId?: string
      error?: string
    }
  } catch {
    parsed = null
  }

  if (!response.ok || parsed?.success === false) {
    const detail = parsed?.error || response.statusText || 'Unknown error'
    throw new Error(`Sequenzy API error (${response.status}): ${detail}`)
  }

  return {
    success: true,
    message: 'Email sent successfully via Sequenzy',
    data: parsed,
  }
}

async function send(data: ProcessedEmailData): Promise<SendEmailResult> {
  const apiKey = env.SEQUENZY_API_KEY
  if (!hasNonEmpty(apiKey)) {
    throw new Error('Sequenzy not configured')
  }

  return sendWithSequenzy(apiKey, data)
}

/**
 * Create the Sequenzy email provider.
 * Returns null if SEQUENZY_API_KEY is not configured.
 *
 * Note: Batch sends fall back to sequential sending.
 */
export function createSequenzyProvider(): EmailProvider | null {
  if (!hasNonEmpty(env.SEQUENZY_API_KEY)) return null

  return {
    name: 'sequenzy',
    send,
  }
}
