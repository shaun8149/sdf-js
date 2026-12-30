export function completedTextFromAnthropicResponse(data, label = 'Anthropic response') {
  if (data?.stop_reason === 'refusal') throw new Error('refusal');
  if (data?.stop_reason !== 'end_turn') {
    const out = data?.usage?.output_tokens;
    const suffix = out == null ? '' : `, out=${out}tok`;
    throw new Error(`${label} incomplete (stop=${data?.stop_reason ?? 'missing'}${suffix})`);
  }
  return (data.content || [])
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('');
}
