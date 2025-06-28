export async function uploadPdfToNotion(pageId, heading, fileName) {
  const { Client } = await import('@notionhq/client');
  const notion = new Client({ auth: process.env.NOTION_TOKEN });

  await notion.blocks.children.append({
    block_id: pageId,
    children: [
      {
        object: 'block',
        type: 'heading_3',
        heading_3: { rich_text: [{ text: { content: heading } }] }
      },
      {
        object: 'block',
        type: 'file',
        file: {
          external: {
            url: `https://storage.googleapis.com/${process.env.GCS_BUCKET}/${fileName}`
          }
        }
      }
    ]
  });
}
