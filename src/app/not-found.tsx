import { ButtonLink } from '../components/ui/Button'
import { Container } from '../components/ui/Container'

export default function NotFound() {
  return (
    <Container className="backdrop-arches flex flex-col items-center py-28 text-center">
      <p className="eyebrow">Page not found</p>
      <h1 className="mt-4 font-display text-6xl text-ink">
        This door is <em className="text-gold-deep">closed</em>
      </h1>
      <p className="mt-4 max-w-md text-lg text-text">The page you were looking for has moved or no longer exists.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink to="/stays">See our apartments</ButtonLink>
        <ButtonLink to="/" variant="outline">
          Home
        </ButtonLink>
      </div>
    </Container>
  )
}
