import { createBook } from './book-content.js';
import { manuscriptChapters } from './manuscript-content.js';

export const editorialParts = manuscriptChapters.map(chapter => ({ title: chapter.title, chapters: [chapter.number] }));

const templates = {
  industry: 'split-screen',
  'building-with-foundry': 'split-screen',
  'agent-responsibilities': 'process-fresco',
  'operational-constraints': 'visual-comparison',
  'existing-architecture': 'operations-explorer',
  'target-architecture': 'architecture-explorer',
  wildfire: 'editorial-explanation',
};

export function createEditorialContent(data) {
  const book = createBook(data);
  let sequenceNumber = 0;
  const sections = book.pages.filter(page => !page.contents).map(page => ({
    ...page,
    template: templates[page.id] ?? 'editorial-explanation',
    sequenceNumber: page.type === 'chapter' ? ++sequenceNumber : null,
    part: editorialParts.findIndex(part => part.chapters.includes(page.chapter) || part.sectionIds?.includes(page.id)),
  }));
  return {
    ...book,
    sections,
    readingPages: editorialParts.map((part, index) => ({
      id: `part-${index + 1}`,
      number: index + 1,
      title: part.title,
      sectionIds: sections.filter(section => section.part === index).map(section => section.id),
    })),
    sequenceCount: book.chapters.reduce((count, chapter) => count + chapter.sections.length, 0),
  };
}
