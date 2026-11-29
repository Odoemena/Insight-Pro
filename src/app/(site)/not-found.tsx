import { ButtonLink } from '../../components/ui/Button'
import { Container } from '../../components/ui/Container'

export default function NotFound() {
  return (
    <Container className="flex flex-col items-center py-24 text-center">
      <p className="text-sm font-bold text-coral">404</p>
      <h1 className="mt-2 text-4xl font-extrabold">We can’t find that page</h1>
      <p className="mt-3 max-w-md text-lg text-text">It may have moved or no longer exists.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink to="/stays" variant="book">
          See our apartments
        </ButtonLink>
        <ButtonLink to="/" variant="outline">
          Go to the home page
        </ButtonLink>
      </div>
    </Container>
  )
}
