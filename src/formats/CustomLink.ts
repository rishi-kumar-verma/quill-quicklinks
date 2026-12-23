import Quill from 'quill';

const BaseLink = Quill.import('formats/link') as any;

type LinkValue = string | { href: string; [attribute: string]: any };

// Quill keeps formats such as colour and font here, so changing a link leaves these alone.
const isStyling = (attr: Attr) => attr.name === 'style' || attr.name === 'class';

/** Quill's link, which can also have attributes such as an id or tracking data. */
class CustomLink extends BaseLink {
  static create(value: LinkValue) {
    const { href, ...attributes } = typeof value === 'object' ? value : { href: value };
    // Quill replaces unsafe addresses, such as "javascript:", with "about:blank".
    const node = super.create(href) as HTMLElement;
    Object.entries(attributes).forEach(([name, val]) => {
      // Pasted links can carry event handlers, such as "onclick". "HREF" would undo the check above.
      if (val != null && !/^(on|href$)/i.test(name)) node.setAttribute(name, val);
    });
    return node;
  }

  static formats(domNode: HTMLElement) {
    const attrs: Record<string, string | null> = {};
    Array.from(domNode.attributes).forEach(attr => {
      attrs[attr.name] = attr.value;
    });
    return attrs;
  }

  format(name: string, value: any) {
    if (name !== CustomLink.blotName || !value) {
      super.format(name, value);
      return;
    }
    // Replace the whole link, so nothing of the previous one is left behind.
    const node = this.domNode as HTMLElement;
    const next = CustomLink.create(value);
    Array.from(node.attributes).forEach(attr => { if (!isStyling(attr)) node.removeAttribute(attr.name); });
    Array.from(next.attributes).forEach(attr => { if (!isStyling(attr)) node.setAttribute(attr.name, attr.value); });
  }
}

Quill.register('formats/link', CustomLink, true);
