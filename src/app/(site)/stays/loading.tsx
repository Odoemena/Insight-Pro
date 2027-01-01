import { Bone, LoadingScreen } from '../../../components/ui/Skeleton'

/* Shown at once when someone opens the apartments page, until the real list arrives */
export default function Loading() {
  return (
    <LoadingScreen label="Loading apartments">
      <div className="border-b border-line bg-surface">
        <div className="mx-auto w-full max-w-[1400px] px-5 py-4 sm:px-8">
          <Bone className="h-14 w-full max-w-3xl" />
        </div>
      </div>
      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-[minmax(0,1fr)] gap-8 px-5 pt-6 pb-16 sm:px-8 lg:grid-cols-[minmax(0,1fr)_440px] xl:grid-cols-[minmax(0,1fr)_520px]">
        <div>
          <Bone className="h-5 w-40" />
          <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i}>
                <Bone className="aspect-square w-full rounded-3xl" />
                <Bone className="mt-3 h-5 w-2/3" />
                <Bone className="mt-2 h-4 w-1/2" />
                <Bone className="mt-2 h-4 w-1/3" />
              </div>
            ))}
          </div>
        </div>
        <Bone className="hidden h-[calc(100vh-12rem)] rounded-3xl lg:block" />
      </div>
    </LoadingScreen>
  )
}
