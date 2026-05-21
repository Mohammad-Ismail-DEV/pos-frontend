import { useAtomValue } from "jotai";
import { BrowserRouter } from "react-router-dom";
import { ErrorBoundary } from "react-error-boundary";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import PageRoutes from "./routes/PageRoutes";
import { atomUser } from "./store/atoms";
import { setBearerToken } from "./axios/axios";
import Login from "./pages/Login";
import Sidebar, { SIDEBAR_WIDTH } from "./components/Sidebar";

function App() {
  const user = useAtomValue(atomUser);
  setBearerToken(user?.token);

  return (
    <div className="App">
      <ErrorBoundary>
        <BrowserRouter>
          {user?.id ? (
            <div style={{ display: "flex" }}>
              <Sidebar />
              <div style={{ marginLeft: SIDEBAR_WIDTH, flex: 1, minHeight: "100vh", background: "#f8fafc" }}>
                <PageRoutes />
              </div>
            </div>
          ) : (
            <Login />
          )}
        </BrowserRouter>
      </ErrorBoundary>
      <ToastContainer position="bottom-right" autoClose={3000} />
    </div>
  );
}

export default App;
