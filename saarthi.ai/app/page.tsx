import { AnimatedShaderHero } from "@/components/ui/animated-shader-hero";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">

      {/* Animated Hero Section */}
      <AnimatedShaderHero />

      {/* Features Grid Placeholder */}
      <section id="how-it-works" className="container grid items-center gap-6 pb-8 pt-6 md:py-10">
        <div className="flex flex-col items-center gap-2">
          <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Features</h2>
          <p className="max-w-[900px] text-gray-500 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed dark:text-gray-400">
            Everything you need to navigate bureaucracy with ease.
          </p>
        </div>
        <div className="mx-auto grid max-w-5xl items-start gap-6 py-12 lg:grid-cols-3 lg:gap-12">
          {/* Feature 1 */}
          <div className="grid gap-1">
            <h3 className="text-xl font-bold">Multilingual AI</h3>
            <p className="text-gray-500 dark:text-gray-400">
              Chat in Hindi, English, or your regional language.
            </p>
          </div>
          {/* Feature 2 */}
          <div className="grid gap-1">
            <h3 className="text-xl font-bold">Smart Validation</h3>
            <p className="text-gray-500 dark:text-gray-400">
              Catch errors before submission to avoid rejections.
            </p>
          </div>
          {/* Feature 3 */}
          <div className="grid gap-1">
            <h3 className="text-xl font-bold">Secure Uploads</h3>
            <p className="text-gray-500 dark:text-gray-400">
              Upload documents safely for instant processing.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
