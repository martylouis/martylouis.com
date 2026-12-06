Lead paragraph. Typography is the craft of making text **readable**, _usable_ and _beautiful_. This page holds every common element, so you can check spacing, rhythm and colour in one place. Here is [an inline link](/work/), some `inline code`, <kbd>⌘</kbd> + <kbd>K</kbd>, <mark>highlighted text</mark>, ~~struck text~~, H<sub>2</sub>O and E = mc<sup>2</sup>.

## Heading level 2

A normal paragraph follows a second-level heading. It has enough words to wrap onto two or three lines at the prose width, so you can see the line height and measure. Good body text has 60 to 75 characters on each line.

### Heading level 3

A paragraph after a third-level heading. Short paragraphs are easier to scan.

#### Heading level 4

A paragraph after a fourth-level heading.

##### Heading level 5

A paragraph after a fifth-level heading.

###### Heading level 6

A paragraph after a sixth-level heading.

## Lists

An unordered list:

- First item
- Second item, which is longer and wraps onto a second line to show the hanging indent of the list marker
- Third item
  - Nested item one
  - Nested item two
    - A third level
- Fourth item

An ordered list:

1. Install the dependencies
2. Seed the local database
3. Start the dev server
   1. Open the site
   2. Open the admin
4. Make a change

A task list:

- [x] Write the content
- [ ] Review the typography
- [ ] Ship it

## Blockquote

> Design is not just what it looks like and feels like. Design is how it works.
>
> A second paragraph in the same quote.

## Code

A fenced code block:

```ts
export function canonicalUrl(path: string): string {
	const url = new URL(path, SITE_ORIGIN);
	if (!url.pathname.endsWith("/")) url.pathname += "/";
	return url.toString();
}
```

A shell block:

```sh
bun install
bun run seed
bun run dev
```

## Table

| Plan    | Price | Pages | Support  |
| ------- | ----: | :---: | -------- |
| Starter |  $900 |   5   | Email    |
| Growth  | $2400 |  15   | Priority |
| Custom  |     – |   ∞   | Direct   |

## Image

![A placeholder landscape image](https://picsum.photos/seed/typography/1200/600)

## Horizontal rule

Text above the rule.

---

Text below the rule.

## Definition and details

<dl>
  <dt>Measure</dt>
  <dd>The length of one line of text.</dd>
  <dt>Leading</dt>
  <dd>The space between lines of text.</dd>
</dl>

<details>
  <summary>A details element</summary>
  <p>Hidden content that shows when you open it.</p>
</details>

## Long text

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.

Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.

A footnote reference.[^1]

[^1]: The footnote text.
