import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Car, Navigation, Zap, MapPin, Battery, Shield } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen gradient-bg">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
              <Car className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-xl text-white">EV Route Planner</span>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" asChild className="text-white hover:text-green-400">
              <Link href="/login">Sign In</Link>
            </Button>
            <Button asChild className="bg-green-500 hover:bg-green-600">
              <Link href="/register">Get Started</Link>
            </Button>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto space-y-8">
          <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight">
            Smart EV Trip Planning for <span className="text-green-400">India</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Plan your electric vehicle journeys with confidence. Get real-time charging station recommendations, battery
            optimization, and route planning tailored for Indian roads.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild className="bg-green-500 hover:bg-green-600 text-lg px-8 py-6">
              <Link href="/register">
                <Navigation className="h-5 w-5 mr-2" />
                Start Planning
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="text-white border-white hover:bg-white hover:text-black text-lg px-8 py-6 bg-transparent"
            >
              <Link href="/login">
                <Car className="h-5 w-5 mr-2" />
                Sign In
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Everything You Need for EV Travel</h2>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Comprehensive tools to make electric vehicle travel seamless across India
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="bg-gray-900/50 border-gray-700 hover:bg-gray-900/70 transition-colors">
            <CardHeader>
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
                <Navigation className="h-6 w-6 text-green-400" />
              </div>
              <CardTitle className="text-white">Smart Route Planning</CardTitle>
              <CardDescription className="text-gray-400">
                Calculate optimal routes based on your EV's battery capacity and efficiency
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-gray-900/50 border-gray-700 hover:bg-gray-900/70 transition-colors">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-blue-400" />
              </div>
              <CardTitle className="text-white">Charging Station Network</CardTitle>
              <CardDescription className="text-gray-400">
                Access to comprehensive database of charging stations across India
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-gray-900/50 border-gray-700 hover:bg-gray-900/70 transition-colors">
            <CardHeader>
              <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center mb-4">
                <Battery className="h-6 w-6 text-yellow-400" />
              </div>
              <CardTitle className="text-white">Battery Optimization</CardTitle>
              <CardDescription className="text-gray-400">
                Real-time battery monitoring and range calculations for your vehicle
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-gray-900/50 border-gray-700 hover:bg-gray-900/70 transition-colors">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
                <MapPin className="h-6 w-6 text-purple-400" />
              </div>
              <CardTitle className="text-white">Interactive Maps</CardTitle>
              <CardDescription className="text-gray-400">
                Visual trip planning with interactive maps and charging station locations
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-gray-900/50 border-gray-700 hover:bg-gray-900/70 transition-colors">
            <CardHeader>
              <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center mb-4">
                <Car className="h-6 w-6 text-red-400" />
              </div>
              <CardTitle className="text-white">Multi-Vehicle Support</CardTitle>
              <CardDescription className="text-gray-400">
                Manage multiple electric vehicles with different specifications
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-gray-900/50 border-gray-700 hover:bg-gray-900/70 transition-colors">
            <CardHeader>
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
                <Shield className="h-6 w-6 text-green-400" />
              </div>
              <CardTitle className="text-white">Secure & Private</CardTitle>
              <CardDescription className="text-gray-400">
                Your data is encrypted and secure with industry-standard protection
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white">Ready to Start Your EV Journey?</h2>
          <p className="text-xl text-gray-300">
            Join thousands of EV owners who trust our platform for their travel planning
          </p>
          <Button size="lg" asChild className="bg-green-500 hover:bg-green-600 text-lg px-8 py-6">
            <Link href="/register">
              <Car className="h-5 w-5 mr-2" />
              Create Free Account
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 bg-gray-900/50">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center">
            <p className="text-gray-400 text-center">
              © 2025 EV Route Planner. Built for the future of sustainable transportation in India.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
