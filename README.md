# Resume template (XeLaTeX)

A free LaTeX resume template for software developers to automate tailoring and jumpstart the career! See the preview below:

![Alt Text](/docs/preview/resume_page_1.png)

## About The Project

The resume, combined with the cover letter, serves as the primary step in securing a job interview. It's crucial to showcase how your skills and experience align with the specific requirements of the job opening. Since programming stacks and skill expectations vary between positions, tailoring your resume content for each job is key to standing out among numerous candidates.

This template is a simplified version inspired by the [Awesome CV and Junhao Dong resume projects](https://github.com/junhaodong/resume). Advanced features have been removed, and the code structure has been refactored to create a template ready for automated customization. It allows for efficient tailoring of your resume content to match the unique requirements of each position you pursue.

Version 2 builds English and Russian versions from one shared layout and compiles them with [Tectonic](https://tectonic-typesetting.github.io/), so there is no TeX distribution to install.

## Getting Started

### Easy way

[Edit Resume on Overleaf.com](https://www.overleaf.com/read/whvrrvtydcmy) (version 1 of the template)

### Local build (VS Code + Node.js)

1. Install [Node.js](https://nodejs.org/) 22.13+ and the [LaTeX Workshop](https://marketplace.visualstudio.com/items?itemName=James-Yu.latex-workshop) VS Code extension.

2. Download the Tectonic engine and the fonts into the project folder:

   ```bash
   npm run setup
   ```

3. Update file content in `src/contacts.tex`, `content/en/content.tex` and `content/ru/content.tex`.
4. Open `cv-en.tex` or `cv-ru.tex` and save it. The recipe in `.vscode/settings.json` builds the PDF into `out/`.

### Set up with an AI coding agent

Paste this prompt into Claude Code, Codex, Cursor or another coding agent:

```text
Clone https://github.com/AnnaBurd/resume-template and set it up on this machine.

1. Check that Node.js 22.13 or newer is installed. If it is missing or older, tell me how to install it for my OS and stop there.
2. In the cloned folder, run `npm run setup`. It installs the npm packages, downloads the Tectonic engine into .tools/ and the fonts into fonts/. Do not install TeX Live, MiKTeX or anything else system-wide.
3. Run `npm run build`. The first build downloads the LaTeX packages it needs, so it can take a few minutes. A "Fontconfig error" line in the output is harmless. Check that out/ has an English and a Russian PDF and out/preview/ has PNG previews.
4. If I use VS Code, install the LaTeX Workshop extension (James-Yu.latex-workshop). The project's .vscode/settings.json already builds the open CV on save.
5. List the files I edit to make the CV mine: src/contacts.tex, images/profile-photo.jpg, cv.config.json (PDF file names), content/en/content.tex and content/ru/content.tex.
```

## Additional scripts

Once the resume is ready, you can use the following scripts to build up-to-date resume pdfs links. See the example - hosted on the GitHub Pages 'docs' folder of this repository - [https://annaburd.github.io/resume-template/](https://annaburd.github.io/resume-template/).

```bash
npm run build                    # Build both languages into out/, with PNG previews
npm run build -- --lang en       # Build one language
npm run build -- --skills acme   # Tailored skills list from content/<lang>/skills/acme.tex, into out/tailored/acme/
npm run publish                  # Build, copy the PDFs into docs/ and update the links in index.html
```

PDF file names and link names are set in `cv.config.json`.

### Tailor the CV to a job with an AI coding agent

```text
Make a tailored English CV for this job: <paste the job posting>.

1. Copy content/en/skills/default.tex to content/en/skills/<company>.tex, with the company name in lowercase.
2. In the copy, put the skills the job asks for first. Use only skills I have: ask me before adding one that is not already in my CV.
3. Build it with `npm run build -- --lang en --skills <company>` and check that the PDF in out/tailored/<company>/ still fits on one page.
4. Do not edit content/en/content.tex or run `npm run publish`: tailored CVs stay on this machine.
```

## Contributions

Contributions to this template are welcome and encouraged. Follow these steps to contribute to the project:

1. **Fork the Repository:** Click on the "Fork" button at the top right corner of the [repository page](https://github.com/AnnaBurd/resume-template). This creates a personal copy of the project in your GitHub account.

2. **Clone the Forked Repository:** Clone your forked repository to your local machine using the following command in your terminal:

   ```bash
   git clone https://github.com/AnnaBurd/resume-template.git
   ```

3. **Create a Branch:** Create a new branch for your contributions. Use a descriptive branch name to convey the purpose of your changes:

   ```bash
   git checkout -b feature-your-contribution
   ```

4. **Make Changes:** Make the necessary changes or improvements to the template.

5. **Commit Changes:** Commit your changes with a clear and concise commit message:

   ```bash
   git commit -m "Add/update feature: your contribution"
   ```

6. **Push Changes:** Push your changes to your forked repository on GitHub:

   ```bash
   git push origin feature-your-contribution
   ```

7. **Submit a Pull Request (PR):** Visit the [original repository](https://github.com/AnnaBurd/resume-template) and click on the "Compare & pull request" button. Provide a brief summary of your changes and submit the pull request.

Your contributions will be reviewed, and once accepted, they will become part of the project. Thank you for your contribution!
