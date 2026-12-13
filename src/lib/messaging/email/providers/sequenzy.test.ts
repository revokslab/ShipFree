import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { SEQUENZY_SEND_URL, sendWithSequenzy } from './sequenzy'

describe('Sequenzy email provider', () => {
  it('posts transactional payload with auth header, attachments, replyTo, and custom headers', async () => {
    const calls: Array<{ url: string; init: RequestInit | undefined }> = []
    const mockFetch = (async (input: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(input), init })
      return new Response(JSON.stringify({ success: true, emailSendId: 'send_123' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }) as typeof fetch

    const result = await sendWithSequenzy(
      'seq_live_test_key',
      {
        to: 'Jane Doe <jane@example.com>',
        subject: 'Welcome to ShipFree',
        html: '<h1>Hello!</h1>',
        senderEmail: 'ShipFree <noreply@example.com>',
        replyTo: 'support@example.com',
        headers: { 'X-Entity-Ref-ID': 'welcome-1' },
        attachments: [
          {
            filename: 'receipt.txt',
            content: Buffer.from('hello-bytes'),
            contentType: 'text/plain',
          },
        ],
      },
      mockFetch
    )

    assert.equal(result.success, true)
    assert.equal(calls.length, 1)
    assert.equal(calls[0]?.url, SEQUENZY_SEND_URL)
    assert.equal(calls[0]?.init?.method, 'POST')
    assert.deepEqual(calls[0]?.init?.headers, {
      Authorization: 'Bearer seq_live_test_key',
      'Content-Type': 'application/json',
    })
    assert.deepEqual(JSON.parse(String(calls[0]?.init?.body)), {
      to: 'jane@example.com',
      subject: 'Welcome to ShipFree',
      body: '<h1>Hello!</h1>',
      from: 'ShipFree <noreply@example.com>',
      replyTo: 'support@example.com',
      attachments: [
        {
          filename: 'receipt.txt',
          content: Buffer.from('hello-bytes').toString('base64'),
          contentType: 'text/plain',
        },
      ],
      headers: { 'X-Entity-Ref-ID': 'welcome-1' },
    })
  })

  it('escapes plain text fallback when html is omitted', async () => {
    let sentBody = ''
    const mockFetch = (async (_input: string | URL | Request, init?: RequestInit) => {
      sentBody = String(init?.body ?? '')
      return new Response(JSON.stringify({ success: true, emailSendId: 'send_456' }), {
        status: 200,
      })
    }) as typeof fetch

    await sendWithSequenzy(
      'seq_live_test_key',
      {
        to: ['a@example.com', 'b@example.com'],
        subject: 'OTP',
        text: 'Code <1234> & verify',
        senderEmail: 'noreply@example.com',
        headers: {},
      },
      mockFetch
    )

    assert.deepEqual(JSON.parse(sentBody), {
      to: ['a@example.com', 'b@example.com'],
      subject: 'OTP',
      body: '<pre>Code &lt;1234&gt; &amp; verify</pre>',
      from: 'noreply@example.com',
    })
  })

  it('throws on API error without leaking the API key', async () => {
    const mockFetch = (async () => {
      return new Response(JSON.stringify({ success: false, error: 'Invalid API key' }), {
        status: 401,
      })
    }) as typeof fetch

    let caughtError = ''
    try {
      await sendWithSequenzy(
        'seq_live_secret_token',
        {
          to: 'user@example.com',
          subject: 'Test',
          html: '<p>Hi</p>',
          senderEmail: 'noreply@example.com',
          headers: {},
        },
        mockFetch
      )
    } catch (error) {
      caughtError = error instanceof Error ? error.message : String(error)
    }

    assert.match(caughtError, /401/)
    assert.match(caughtError, /Invalid API key/)
    assert.ok(!caughtError.includes('seq_live_secret_token'))
  })
})
