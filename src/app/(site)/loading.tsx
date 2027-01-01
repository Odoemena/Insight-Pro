import { Container } from '../../components/ui/Container'
import { Bone, LoadingScreen } from '../../components/ui/Skeleton'

/* Shown at once while any public page loads, so a click always gets an instant response */
export default function Loading() {
  return (
    <LoadingScreen label="Loading page">
      <Container className="py-12 sm:py-16">
        <Bone className="h-10 w-2/3 max-w-xl" />
        <Bone className="mt-4 h-5 w-1/2 max-w-md" />
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          <Bone className="aspect-[4/3] w-full rounded-3xl" />
          <Bone className="aspect-[4/3] w-full rounded-3xl" />
          <Bone className="aspect-[4/3] w-full rounded-3xl" />
        </div>
      </Container>
    </LoadingScreen>
  )
}
