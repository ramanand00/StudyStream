import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/Navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageCircle, Share, Clock, Code, Database, Brain, Users, Star } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function Home() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Fetch stories
  const { data: stories = [], isLoading: storiesLoading } = useQuery({
    queryKey: ["/api/stories"],
    retry: false,
  });

  // Fetch posts
  const { data: posts = [], isLoading: postsLoading } = useQuery({
    queryKey: ["/api/posts"],
    retry: false,
  });

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffHours < 1) return "now";
    if (diffHours === 1) return "1h";
    return `${diffHours}h`;
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  if (!isAuthenticated || isLoading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">Loading...</div>
    </div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Feed */}
          <div className="lg:col-span-3">
            {/* Stories Section */}
            <Card className="mb-8">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Clock className="h-5 w-5 text-amber-600 mr-2" />
                  Student Stories (24h)
                </h2>
                <div className="flex space-x-4 overflow-x-auto pb-2">
                  {storiesLoading ? (
                    <div className="text-sm text-gray-500">Loading stories...</div>
                  ) : stories.length === 0 ? (
                    <div className="text-sm text-gray-500">No active stories</div>
                  ) : (
                    stories.map((story: any) => (
                      <div key={story.id} className="flex-shrink-0 text-center cursor-pointer group">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-r from-pink-500 to-violet-500 p-0.5">
                          <Avatar className="w-full h-full">
                            <AvatarImage src={story.user.profileImageUrl} />
                            <AvatarFallback className="bg-white text-gray-600">
                              {getInitials(story.user.firstName, story.user.lastName)}
                            </AvatarFallback>
                          </Avatar>
                        </div>
                        <p className="text-xs text-gray-600 mt-1 group-hover:text-primary">
                          {story.user.firstName || "User"}
                        </p>
                        <p className="text-xs text-gray-400">{formatTimeAgo(story.createdAt)}</p>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* News Feed */}
            <div className="space-y-6">
              {postsLoading ? (
                <Card>
                  <CardContent className="p-6">
                    <div className="text-center text-gray-500">Loading posts...</div>
                  </CardContent>
                </Card>
              ) : posts.length === 0 ? (
                <Card>
                  <CardContent className="p-6">
                    <div className="text-center text-gray-500">No posts available</div>
                  </CardContent>
                </Card>
              ) : (
                posts.map((post: any) => (
                  <Card key={post.id} className="overflow-hidden">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <Avatar>
                            <AvatarImage src={post.user.profileImageUrl} />
                            <AvatarFallback>
                              {getInitials(post.user.firstName, post.user.lastName)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {post.user.firstName && post.user.lastName 
                                ? `${post.user.firstName} ${post.user.lastName}`
                                : post.user.email || "User"}
                            </h3>
                            <p className="text-sm text-gray-500">{formatTimeAgo(post.createdAt)}</p>
                          </div>
                        </div>
                      </div>
                      {post.title && (
                        <h4 className="font-semibold text-gray-900 mb-2">{post.title}</h4>
                      )}
                      <p className="text-gray-700 mb-4">{post.content}</p>
                      {post.mediaUrl && (
                        <img 
                          src={post.mediaUrl} 
                          alt="Post media" 
                          className="w-full h-48 object-cover rounded-lg mb-4" 
                        />
                      )}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="flex items-center space-x-6">
                          <Button variant="ghost" size="sm" className="text-gray-600 hover:text-primary">
                            <Heart className="h-4 w-4 mr-2" />
                            <span className="text-sm">{post.likes} likes</span>
                          </Button>
                          <Button variant="ghost" size="sm" className="text-gray-600 hover:text-primary">
                            <MessageCircle className="h-4 w-4 mr-2" />
                            <span className="text-sm">{post.comments} comments</span>
                          </Button>
                          <Button variant="ghost" size="sm" className="text-gray-600 hover:text-primary">
                            <Share className="h-4 w-4 mr-2" />
                            <span className="text-sm">Share</span>
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Quick Stats */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Your Progress</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Courses Completed</span>
                    <span className="font-semibold text-primary">7/12</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full" style={{ width: '58%' }}></div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Study Streak</span>
                    <span className="font-semibold text-amber-600">🔥 15 days</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Trending Courses */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Trending Courses</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Code className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">React.js Complete</p>
                      <p className="text-xs text-gray-500">2.3k students</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                      <Database className="h-4 w-4 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">MySQL Advanced</p>
                      <p className="text-xs text-gray-500">1.8k students</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Brain className="h-4 w-4 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">Data Structures</p>
                      <p className="text-xs text-gray-500">1.5k students</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
