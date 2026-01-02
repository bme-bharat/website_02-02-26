const SectionSkeleton = ({ title }) => {
  return (
    <div className="max-w-[1155px] mx-auto p-4 animate-pulse">
      {/* Section title */}
      <div className="h-6 w-40 bg-gray-300 rounded mb-4" />

      {/* Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-40 bg-gray-200 rounded"
          />
        ))}
      </div>
    </div>
  );
};

export default SectionSkeleton;
