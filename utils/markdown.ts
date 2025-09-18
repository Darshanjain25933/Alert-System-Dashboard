/**
 * A simple markdown parser to convert basic markdown syntax to HTML.
 * Supports bold (`**text**`) and unordered lists (`* item`).
 *
 * @param text The raw markdown text to parse.
 * @returns An HTML string representation of the parsed markdown.
 */
export const parseMarkdown = (text: string): string => {
    let html = text;

    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Lists
    // Regex to find blocks of list items.
    const listRegex = /((^|\n)\*\s.*)+/g;
    html = html.replace(listRegex, (match) => {
        const items = match
            .trim()
            .split('\n')
            .map(item => item.trim().replace(/^\*\s?/, '')) // remove leading '*'
            .filter(Boolean);
        if (items.length > 0) {
            return `<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`;
        }
        return '';
    });

    // Newlines
    html = html.replace(/\n/g, '<br />');
    
    // Cleanup <br> tags around and within lists
    html = html.replace(/<br \s*\/?><ul>/g, '<ul>');
    html = html.replace(/<\/ul><br \s*\/?>/g, '</ul>');
    html = html.replace(/<\/li><br \s*\/?><li>/g, '</li><li>');

    return html;
};
