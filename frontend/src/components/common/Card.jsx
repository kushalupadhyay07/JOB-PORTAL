
function Card({
  children,
  padding = "md",
  shadow = true,
  className = "",
}) {
  const paddings = {
    sm: "p-4",
    md: "p-6",
    lg: "p-8",
  };

  return (
    <div
      className={`
        bg-white
        border border-slate-200
        rounded-2xl
        ${paddings[padding] || paddings.md}
        ${shadow ? "shadow-sm" : ""}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

export default Card;
