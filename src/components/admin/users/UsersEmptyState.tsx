/* eslint-disable @typescript-eslint/no-unused-vars */

export default function UsersEmptyState() {
  return (
    <div className="px-8 py-12 text-center">
      <div className="text-text-tertiary">
        <svg className="mx-auto h-12 w-12 text-text-tertiary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-text-primary">No users found</h3>
        <p className="mt-1 text-sm text-text-tertiary">No users match your current filters.</p>
      </div>
    </div>
  );
}