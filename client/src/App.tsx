import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ProtectedRoute from "@/components/ProtectedRoute";
import NotFound from "@/pages/NotFound";
import Home from "@/pages/Home";
import Blog from "@/pages/Blog";
import BlogPost from "@/pages/BlogPost";
import About from "@/pages/About";
import Login from "@/pages/Login";
import EditorDashboard from "@/pages/editor/EditorDashboard";
import EditorPosts from "@/pages/editor/EditorPosts";
import PostEditor from "@/pages/editor/PostEditor";
import EditorBooks from "@/pages/editor/EditorBooks";
import EditorMembers from "@/pages/editor/EditorMembers";
import { Route, Switch, useParams } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

// Wrapper components for routes with params
function NewPostPage() {
  return (
    <ProtectedRoute requiredRole="editor">
      <PostEditor />
    </ProtectedRoute>
  );
}

function EditPostPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <ProtectedRoute requiredRole="editor">
      <PostEditor postId={Number(id)} />
    </ProtectedRoute>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={Home} />
      <Route path="/blog" component={Blog} />
      <Route path="/blog/:slug" component={BlogPost} />
      <Route path="/about" component={About} />
      <Route path="/login" component={Login} />

      {/* Editor routes — all protected */}
      <Route path="/editor">
        {() => (
          <ProtectedRoute requiredRole="editor">
            <EditorDashboard />
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/editor/posts">
        {() => (
          <ProtectedRoute requiredRole="editor">
            <EditorPosts />
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/editor/posts/new" component={NewPostPage} />
      <Route path="/editor/posts/:id/edit" component={EditPostPage} />
      <Route path="/editor/books">
        {() => (
          <ProtectedRoute requiredRole="editor">
            <EditorBooks />
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/editor/members">
        {() => (
          <ProtectedRoute requiredRole="editor">
            <EditorMembers />
          </ProtectedRoute>
        )}
      </Route>

      {/* Fallback */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster richColors position="top-right" />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
