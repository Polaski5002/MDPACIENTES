export async function buildMarkdown(section, row, template, openai) {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: template },
      { role: 'user', content: JSON.stringify({ section, data: row }) }
    ]
  });
  return completion.choices[0].message.content;
}
