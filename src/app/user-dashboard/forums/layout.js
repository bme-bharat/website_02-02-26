export default function ForumsLayout({ children, modal }) {
  return (
    <div className="relative">
      {/* Forum list */}
      {children}

      {/* Modal slot */}
      {modal}
    </div>
  );
}
