import { Container } from '../../../../components/ui/Container'
import { Bone, LoadingScreen } from '../../../../components/ui/Skeleton'

/* Shown at once when an apartment is opened: photo grid, details and the booking box */
export default function Loading() {
  return (
    <LoadingScreen label="Loading apartment">
      <Container className="pt-5 pb-16">
        <Bone className="h-4 w-48" />
        <Bone className="mt-5 h-9 w-72" />
        <Bone className="mt-3 h-4 w-56" />
        <div className="mt-6 grid h-[260px] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-3xl sm:h-[420px]">
          <Bone className="col-span-4 row-span-2 rounded-none sm:col-span-2" />
          <Bone className="hidden rounded-none sm:block" />
          <Bone className="hidden rounded-none sm:block" />
          <Bone className="hidden rounded-none sm:block" />
          <Bone className="hidden rounded-none sm:block" />
        </div>
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
          <div>
            <Bone className="h-6 w-1/2" />
            <Bone className="mt-4 h-4 w-full" />
            <Bone className="mt-2 h-4 w-11/12" />
            <Bone className="mt-2 h-4 w-3/4" />
          </div>
          <Bone className="hidden h-80 rounded-3xl lg:block" />
        </div>
      </Container>
    </LoadingScreen>
  )
}
