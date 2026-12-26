import { Fragment, ReactNode } from 'react';

import CmsLink from '@/components/CmsLink/CmsLink';
import getLinkUrl from '@/tools/getLinkUrl';
import type { StoryblokRichTextDoc } from '@/types/storyblok/storyblok';

type NodeType = StoryblokRichTextDoc['content'][number];
type TextNodeType = Extract<NodeType, { type: 'text' }>;
type MarkType = NonNullable<TextNodeType['marks']>[number];

const getContent = (node: NodeType): NodeType[] => ('content' in node && node.content) || [];

const hasText = (node: NodeType): boolean =>
  node.type === 'text' ? Boolean(node.text?.trim()) : getContent(node).some(hasText);

const addMark = (children: ReactNode, mark: MarkType): ReactNode => {
  switch (mark.type) {
    case 'bold':
      return <strong>{children}</strong>;
    case 'code':
      return <code className='rounded bg-label px-1 font-mono text-[0.9em]'>{children}</code>;
    case 'italic':
      return <em>{children}</em>;
    case 'link': {
      const { anchor, href, linktype } = mark.attrs ?? {};
      const url = getLinkUrl({
        anchor: anchor ?? undefined,
        cached_url: href ?? undefined,
        linktype: linktype ?? undefined
      });

      return url ? (
        <CmsLink className='underline hover:decoration-[3px]' href={url}>
          {children}
        </CmsLink>
      ) : (
        children
      );
    }
    default:
      return children;
  }
};

// Nodes have no id of their own, and are never moved around while the page is open
const renderNodes = (nodes: NodeType[]): ReactNode =>
  // eslint-disable-next-line react/no-array-index-key, @typescript-eslint/no-use-before-define
  nodes.map((node, index) => <Fragment key={index}>{renderNode(node)}</Fragment>);

const renderNode = (node: NodeType): ReactNode => {
  if (node.type === 'text') return (node.marks ?? []).reduce(addMark, node.text as ReactNode);
  if (node.type === 'hard_break') return <br />;
  if (!hasText(node)) return null;

  const children = renderNodes(getContent(node));

  switch (node.type) {
    case 'blockquote':
      return <blockquote className='border-l-4 border-mango pl-5'>{children}</blockquote>;
    case 'bullet_list':
      return <ul className='list-disc pl-6'>{children}</ul>;
    case 'heading':
      // The title of the article is the only heading 1
      return Number(node.attrs?.level) > 2 ? (
        <h3 className='!mt-9 mb-0 text-xl md:mb-0 md:text-2xl'>{children}</h3>
      ) : (
        <h2 className='!mt-12 mb-0 text-[30px] md:mb-0 md:text-[40px]'>{children}</h2>
      );
    case 'list_item':
      return <li className='space-y-2'>{children}</li>;
    case 'ordered_list':
      return (
        <ol className='list-decimal pl-6' start={node.attrs?.order}>
          {children}
        </ol>
      );
    case 'paragraph':
      return <p>{children}</p>;
    default:
      return children;
  }
};

/** Text from Storyblok's text editor. Anything it doesn't know shows as its text, and never as HTML. */
const RichText = ({ value }: { value?: StoryblokRichTextDoc }) => {
  const nodes = value?.content ?? [];

  if (!nodes.some(hasText)) return null;

  return <div className='space-y-5 break-words [&>:first-child]:!mt-0'>{renderNodes(nodes)}</div>;
};

export default RichText;
