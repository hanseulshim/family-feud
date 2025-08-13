const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen text-center"
      style={{
        background: "radial-gradient(circle, #4a90e2, #1c3b70)",
        color: "#fff",
        padding: "2rem",
      }}
    >
      {children}
    </div>
  );
};

export default Layout;
