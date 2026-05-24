const Features = () => {
  return (
    <div className="w-full flex justify-center py-10 px-4 ">

      <div className="w-full max-w-6xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 place-items-center ">

        {/* Card 1 */}
        <div className="w-full max-w-70 bg-white border rounded-2xl shadow-md hover:shadow-xl transition p-6 text-center">
          <div className="text-blue-500 text-4xl mb-3">✔</div>
          <h2 className="font-semibold text-lg">Top Trusted</h2>
          <p className="text-sm text-gray-500 mt-2">
            Trusted by thousands of readers
          </p>
        </div>

        {/* Card 2 */}
        <div className="w-full max-w-70 bg-white border rounded-2xl shadow-md hover:shadow-xl transition p-6 text-center">
          <div className="text-green-500 text-4xl mb-3">🚚</div>
          <h2 className="font-semibold text-lg">7 Days Delivery</h2>
          <p className="text-sm text-gray-500 mt-2">
            Fast delivery all over Pakistan
          </p>
        </div>

        {/* Card 3 */}
        <div className="w-full max-w-70 bg-white border rounded-2xl shadow-md hover:shadow-xl transition p-6 text-center">
          <div className="text-yellow-500 text-4xl mb-3">💵</div>
          <h2 className="font-semibold text-lg">Cash on Delivery</h2>
          <p className="text-sm text-gray-500 mt-2">
            Pay when you receive your order
          </p>
        </div>

        {/* Card 4 */}
        <div className="w-full max-w-70 bg-white border rounded-2xl shadow-md hover:shadow-xl transition p-6 text-center">
          <div className="text-purple-500 text-4xl mb-3">📚</div>
          <h2 className="font-semibold text-lg">500+ Books</h2>
          <p className="text-sm text-gray-500 mt-2">
            Wide collection of books available
          </p>
        </div>

      </div>
    </div>
  )
}

export default Features