import { Outlet } from 'react-router-dom'
import { Clock } from 'lucide-react'

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center items-center gap-2">
          <Clock className="h-10 w-10 text-primary" />
          <h1 className="text-3xl font-bold text-primary">Clockwork</h1>
        </div>
        <p className="mt-2 text-center text-sm text-gray-600">
          Compliance Reminder System
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
