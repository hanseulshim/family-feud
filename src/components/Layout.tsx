const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen text-center bg-background"
      style={{
        backgroundImage: `repeating-radial-gradient(circle, rgba(255, 250, 200, 0.75) 0, rgba(255, 250, 200, 0.75) 4px, transparent 6px 32px, transparent 32px 32px)`,
        backgroundSize: "32px 32px",
        backgroundPosition: "16px 16px",
        color: "#fff",
        padding: "2rem",
      }}
    >
      {children}
    </div>
  );
};

export default Layout;
