import { LoginForm } from "@/components/auth/login-form"
import Link from "next/link"

export default function LoginPage() {
  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-white">EV Route Planner</h1>
          <p className="text-gray-400">Smart charging solutions for your electric journey</p>
        </div>

        <LoginForm />

        <div className="text-center">
          <p className="text-gray-400">
            Don't have an account?{" "}
            <Link href="/register" className="text-green-400 hover:text-green-300 font-medium">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
