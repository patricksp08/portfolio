import { ChatPanel } from "@/components/chat-panel";
import { SiteHeader } from "@/components/site-header";
import { ui } from "@/i18n/ui";
import type { Lang } from "@/lib/knowledge";
import { ARCHITECTURE_DOC_URL } from "@/lib/links";
import { getPageModel } from "@/lib/load-knowledge";
import { isPlaceholder, splitList } from "@/lib/format";
import type { PageModel } from "@/lib/page-model";

export async function Portfolio({ lang }: { lang: Lang }) {
  const model = await getPageModel(lang);
  const copy = ui(lang);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: model.name,
    jobTitle: model.role,
    email: model.contact.email,
    telephone: model.contact.phoneHref.replace("tel:", ""),
    address: model.location,
    sameAs: [model.contact.linkedin, model.contact.github],
    description: model.lede,
  };

  return (
    <>
      <SiteHeader lang={lang} copy={copy} />
      <main id="conteudo" className="mx-auto w-full max-w-6xl px-5 pb-20">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Hero model={model} copy={copy} />
        <Stats model={model} title={copy.numbers} />
        <Experience model={model} title={copy.sections.experience} />
        <AppliedAi model={model} title={copy.sections.ai} />
        <Skills model={model} title={copy.sections.skills} />
        <Projects model={model} title={copy.sections.projects} howBuilt={copy.howBuilt} />
        <section id="assistente" className="mt-20 scroll-mt-24">
          <ChatPanel lang={lang} copy={copy} />
        </section>
        <Education
          model={model}
          title={copy.sections.education}
          languagesHeading={copy.languagesHeading}
        />
        <Contact model={model} title={copy.sections.contact} />
      </main>
    </>
  );
}

function Hero({ model, copy }: { model: PageModel; copy: ReturnType<typeof ui> }) {
  return (
    <section id="topo" className="grid gap-8 py-16 sm:py-24">
      <p className="font-mono text-xs tracking-[0.18em] text-accent uppercase">{model.location}</p>
      <div className="grid gap-5">
        <h1 className="max-w-4xl font-display text-5xl leading-none text-ink sm:text-7xl">
          {model.name}
        </h1>
        <p className="max-w-3xl text-xl text-ink sm:text-2xl">{model.role}</p>
        <p className="max-w-2xl text-lg leading-8 text-muted">{model.lede}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <a
          href={`mailto:${model.contact.email}`}
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink"
        >
          {copy.talk}
        </a>
        <button
          type="button"
          className="rounded-full border border-line px-5 py-2.5 text-sm"
          disabled
          aria-disabled="true"
        >
          {copy.downloadCv}
        </button>
        <p className="text-sm text-muted">{copy.cvTodo}</p>
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted">
        {model.availability.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

function Stats({ model, title }: { model: PageModel; title: string }) {
  return (
    <section aria-labelledby="numeros" className="border-y border-line">
      <h2 id="numeros" className="sr-only">
        {title}
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4">
        {model.stats.map((stat) => (
          <article
            key={stat.figure}
            className="border-line px-1 py-6 sm:px-4 lg:border-l lg:first:border-l-0"
          >
            <p className="font-display text-4xl text-ink">{stat.figure}</p>
            <p className="mt-2 text-sm leading-6 text-muted">{stat.caption}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Experience({ model, title }: { model: PageModel; title: string }) {
  return (
    <section id="experiencia" className="mt-20 scroll-mt-24">
      <h2 className="font-display text-4xl">{title}</h2>
      <div className="timeline mt-8">
        {model.jobs.map((job) => (
          <article key={job.file}>
            <h3 className="text-2xl">{job.org}</h3>
            <p className="mt-1 font-mono text-sm text-accent">{job.period}</p>
            <p className="mt-2 text-muted">{job.role}</p>
            <ul className="mt-4 grid list-disc gap-2 pl-5 leading-7">
              {job.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

function AppliedAi({ model, title }: { model: PageModel; title: string }) {
  return (
    <section id="ia" className="mt-20 scroll-mt-24">
      <h2 className="font-display text-4xl">{title}</h2>
      <ul className="mt-4 grid max-w-3xl gap-2 text-muted">
        {model.aiLead.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {model.aiCards.map((card) => (
          <article key={card.title} className="rounded-3xl border border-line bg-raised p-5">
            <h3 className="text-xl">{card.title}</h3>
            <ul className="mt-3 grid gap-2 text-sm leading-6 text-muted">
              {card.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

function Skills({ model, title }: { model: PageModel; title: string }) {
  return (
    <section id="competencias" className="mt-20 scroll-mt-24">
      <h2 className="font-display text-4xl">{title}</h2>
      <div className="mt-8 grid gap-6">
        {model.skillGroups.map((group) => (
          <article key={group.title}>
            <h3 className="text-lg">{group.title}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {group.bullets
                .flatMap((bullet) => splitList(bullet))
                .map((item) => (
                  <li key={item} className="rounded-full bg-chip px-3 py-1 text-sm">
                    {item}
                  </li>
                ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

function Projects({
  model,
  title,
  howBuilt,
}: {
  model: PageModel;
  title: string;
  howBuilt: string;
}) {
  return (
    <section id="projetos" className="mt-20 scroll-mt-24">
      <h2 className="font-display text-4xl">{title}</h2>
      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {model.projects.map((project) => (
          <article key={project.title} className="rounded-3xl border border-line p-5">
            <h3 className="text-xl">{project.title}</h3>
            <ul className="mt-3 grid gap-2 text-sm leading-6">
              {project.bullets.map((bullet) => {
                if (bullet.includes("docs/architecture.md")) {
                  return (
                    <li key={bullet}>
                      <a
                        href={ARCHITECTURE_DOC_URL}
                        className="text-accent underline decoration-1 underline-offset-4"
                      >
                        {howBuilt}
                      </a>
                    </li>
                  );
                }
                const url = /https:\/\/\S+/.exec(bullet);
                if (url) {
                  return (
                    <li key={bullet}>
                      <a
                        href={url[0]}
                        className="text-accent underline decoration-1 underline-offset-4"
                      >
                        {bullet}
                      </a>
                    </li>
                  );
                }
                return (
                  <li key={bullet} className={isPlaceholder(bullet) ? "placeholder" : undefined}>
                    {bullet}
                  </li>
                );
              })}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

function Education({
  model,
  title,
  languagesHeading,
}: {
  model: PageModel;
  title: string;
  languagesHeading: string;
}) {
  return (
    <section id="formacao" className="mt-20 scroll-mt-24">
      <h2 className="font-display text-4xl">{title}</h2>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="grid gap-4">
          {model.education.map((item) => (
            <article key={item.title}>
              <h3 className="text-lg">{item.title}</h3>
              <ul className="mt-2 grid gap-1 text-muted">
                {item.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <article>
          <h3 className="text-lg">{languagesHeading}</h3>
          <ul className="mt-2 grid gap-1 text-muted">
            {model.languages.map((language) => (
              <li key={language}>{language}</li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}

function Contact({ model, title }: { model: PageModel; title: string }) {
  const links = [
    { href: `mailto:${model.contact.email}`, label: model.contact.email },
    { href: model.contact.linkedin, label: "LinkedIn" },
    { href: model.contact.github, label: "GitHub" },
    { href: model.contact.phoneHref, label: model.contact.phone },
  ];
  return (
    <section id="contato" className="mt-20 scroll-mt-24 border-t border-line pt-10">
      <h2 className="font-display text-4xl">{title}</h2>
      <ul className="mt-6 flex flex-wrap gap-3">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className="inline-flex rounded-full border border-line px-4 py-2 text-sm hover:border-accent"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
