import { Bone, LoadingScreen } from '../../../components/ui/Skeleton'

/* Shown at once when moving between admin pages; the menu stays where it is */
export default function Loading() {
  return (
    <LoadingScreen label="Loading">
      <Bone className="h-8 w-56" />
      <Bone className="mt-3 h-4 w-80 max-w-full" />
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Bone className="h-24 rounded-2xl" />
        <Bone className="h-24 rounded-2xl" />
        <Bone className="h-24 rounded-2xl" />
      </div>
      <Bone className="mt-6 h-72 rounded-2xl" />
    </LoadingScreen>
  )
}
