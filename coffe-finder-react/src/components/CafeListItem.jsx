import React from 'react'
const CafeListItem = React.memo(({ cafe, isFavorite, onFavoriteClick }) => (
  <div
    onClick={() => {}}
    className="flex justify-between items-center p-3 border-b cursor-pointer bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 transition-colors duration-200 shadow-sm"
  >
    <span className="font-medium">{cafe.name}</span>
    <button
      onClick={(e) => {
        e.stopPropagation();
        onFavoriteClick(cafe);
      }}
      className={`text-red-500 ${isFavorite ? "text-red-600" : ""}`}
    >
      {isFavorite ? "❤️" : "🤍"}
    </button>
  </div>
));

export default CafeListItem