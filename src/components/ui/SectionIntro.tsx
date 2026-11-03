import { Reveal } from './Reveal'

type Props = {
  eyebrow: string
  /** The heading; the `accent` words are set in gold italic */
  title: string
  accent?: string
  intro?: string
  align?: 'center' | 'left'
  as?: 'h1' | 'h2'
  id?: string
  className?: string
  tone?: 'dark' | 'light'
}

export function SectionIntro({ eyebrow, title, accent, intro, align = 'center', as: Tag = 'h2', id, className = '', tone = 'dark' }: Props) {
  const centered = align === 'center'
  const light = tone === 'light'
  return (
    <Reveal className={`${centered ? 'mx-auto text-center' : ''} max-w-3xl ${className}`}>
      <p className={`eyebrow ${light ? 'text-gold' : ''}`}>{eyebrow}</p>
      <Tag
        id={id}
        className={`mt-4 font-display leading-[1.05] tracking-[-0.01em] ${light ? 'text-cream' : 'text-ink'} ${
          Tag === 'h1' ? 'text-[2.7rem] sm:text-6xl lg:text-[4.2rem]' : 'text-[2.3rem] sm:text-5xl lg:text-[3.3rem]'
        }`}
      >
        {title}
        {accent && (
          <>
            {' '}
            <em className={light ? 'text-gold' : 'text-gold-deep'}>{accent}</em>
          </>
        )}
      </Tag>
      {intro && (
        <p className={`mt-5 text-lg leading-relaxed sm:text-[1.15rem] ${light ? 'text-cream/75' : 'text-text'} ${centered ? 'mx-auto max-w-2xl' : 'max-w-xl'}`}>
          {intro}
        </p>
      )}
    </Reveal>
  )
}
