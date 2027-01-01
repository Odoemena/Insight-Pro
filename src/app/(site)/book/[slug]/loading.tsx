import { Container } from '../../../../components/ui/Container'
import { Bone, LoadingScreen } from '../../../../components/ui/Skeleton'

/* Shown at once after Reserve, while the booking form loads */
export default function Loading() {
  return (
    <LoadingScreen label="Loading booking form">
      <Container className="py-10">
        <Bone className="h-6 w-80 max-w-full" />
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_400px]">
          <div className="space-y-4">
            <Bone className="h-8 w-56" />
            <Bone className="h-12 w-full rounded-2xl" />
            <Bone className="h-12 w-full rounded-2xl" />
            <Bone className="h-12 w-full rounded-2xl" />
            <Bone className="h-12 w-48" />
          </div>
          <Bone className="h-80 rounded-3xl" />
        </div>
      </Container>
    </LoadingScreen>
  )
}
