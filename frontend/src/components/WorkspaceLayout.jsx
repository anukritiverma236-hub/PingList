
import Sidebar from './Sidebar'

function WorkspaceLayout({ children }) {
  return (
    <div
      className="min-h-screen p-3 sm:p-5 lg:p-8"
      style={{
        background: 'var(--background)',
        color: 'var(--text)',
      }}
    >
      <div className="mx-auto max-w-[1600px] flex flex-col lg:flex-row items-start gap-5">
        <Sidebar />

        <main className="flex-1 min-w-0 w-full">
          {children}
        </main>
      </div>
    </div>
  )
}

export default WorkspaceLayout
