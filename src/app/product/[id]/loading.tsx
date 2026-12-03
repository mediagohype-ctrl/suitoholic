import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function ProductLoading() {
  return (
    <div className="min-h-screen bg-store-canvas text-[#111]">
      <Header />
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 animate-pulse">
          <div className="lg:col-span-7 grid grid-cols-2 gap-4">
            <div className="aspect-[3/4] rounded-xl bg-[#ECE7DD]" />
            <div className="aspect-[3/4] rounded-xl bg-[#ECE7DD]" />
          </div>
          <div className="lg:col-span-5 space-y-5">
            <div className="h-4 w-28 rounded bg-[#ECE7DD]" />
            <div className="h-9 w-3/4 rounded bg-[#ECE7DD]" />
            <div className="h-6 w-32 rounded bg-[#ECE7DD]" />
            <div className="h-24 w-full rounded bg-[#ECE7DD]" />
            <div className="h-12 w-full rounded-lg bg-[#ECE7DD]" />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
