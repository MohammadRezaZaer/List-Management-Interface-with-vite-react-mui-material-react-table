
import './App.css'
import {Example} from "./TS.tsx";
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import {lazy, Suspense} from "react";
//react query setup in App.tsx
const ReactQueryDevtoolsProduction = lazy(() =>
    import('@tanstack/react-query-devtools/build/modern/production.js').then(
        (d) => ({
            default: d.ReactQueryDevtools,
        }),
    ),
);
function App() {
    const queryClient = new QueryClient();
  return (
    <>
        <QueryClientProvider client={queryClient}>
            <Example />
            <Suspense fallback={null}>
                <ReactQueryDevtoolsProduction />
            </Suspense>
        </QueryClientProvider>
    </>
  )
}

export default App
