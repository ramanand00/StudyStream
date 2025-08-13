import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/Navigation";
import ChapterNotesModal from "@/components/ChapterNotesModal";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { 
  Home, 
  ChevronRight, 
  Users, 
  Star, 
  Book, 
  Download, 
  Eye, 
  Lock,
  Table,
  Database,
  Cpu
} from "lucide-react";

type ViewType = 'catalog' | 'semesters' | 'books' | 'chapters';

interface CourseState {
  view: ViewType;
  selectedCourse?: any;
  selectedSemester?: any;
  selectedBook?: any;
  selectedChapter?: any;
}

export default function Courses() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [state, setState] = useState<CourseState>({ view: 'catalog' });
  const [showNotesModal, setShowNotesModal] = useState(false);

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

  // Fetch data based on current view
  const { data: courses = [], isLoading: coursesLoading } = useQuery({
    queryKey: ["/api/courses"],
    enabled: state.view === 'catalog',
  });

  const { data: semesters = [], isLoading: semestersLoading } = useQuery({
    queryKey: ["/api/courses", state.selectedCourse?.id, "semesters"],
    enabled: state.view === 'semesters' && !!state.selectedCourse?.id,
  });

  const { data: books = [], isLoading: booksLoading } = useQuery({
    queryKey: ["/api/semesters", state.selectedSemester?.id, "books"],
    enabled: state.view === 'books' && !!state.selectedSemester?.id,
  });

  const { data: chapters = [], isLoading: chaptersLoading } = useQuery({
    queryKey: ["/api/books", state.selectedBook?.id, "chapters"],
    enabled: state.view === 'chapters' && !!state.selectedBook?.id,
  });

  const navigateTo = (view: ViewType, data?: any) => {
    setState(prev => {
      const newState = { ...prev, view };
      switch (view) {
        case 'catalog':
          return { view: 'catalog' };
        case 'semesters':
          return { ...newState, selectedCourse: data };
        case 'books':
          return { ...newState, selectedSemester: data };
        case 'chapters':
          return { ...newState, selectedBook: data };
      }
      return newState;
    });
  };

  const openChapterNotes = (chapter: any) => {
    setState(prev => ({ ...prev, selectedChapter: chapter }));
    setShowNotesModal(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Complete</Badge>;
      case 'in_progress':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">In Progress</Badge>;
      case 'locked':
        return <Badge variant="outline">Locked</Badge>;
      default:
        return <Badge variant="outline">Not Started</Badge>;
    }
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
        {/* Breadcrumb */}
        {state.view !== 'catalog' && (
          <Breadcrumb className="mb-8">
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink 
                  href="#" 
                  onClick={() => navigateTo('catalog')}
                  className="flex items-center"
                >
                  <Home className="h-4 w-4 mr-2" />
                  Courses
                </BreadcrumbLink>
              </BreadcrumbItem>
              {state.view !== 'catalog' && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink 
                      href="#"
                      onClick={() => navigateTo('semesters', state.selectedCourse)}
                    >
                      {state.selectedCourse?.name}
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                </>
              )}
              {(state.view === 'books' || state.view === 'chapters') && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink 
                      href="#"
                      onClick={() => navigateTo('books', state.selectedSemester)}
                    >
                      {state.selectedSemester?.name}
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                </>
              )}
              {state.view === 'chapters' && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink href="#" className="text-gray-500">
                      {state.selectedBook?.title}
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                </>
              )}
            </BreadcrumbList>
          </Breadcrumb>
        )}

        {/* Course Catalog View */}
        {state.view === 'catalog' && (
          <div>
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900">All Courses</h1>
              <div className="flex items-center space-x-4">
                <Select>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="All Departments" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    <SelectItem value="cs">Computer Science</SelectItem>
                    <SelectItem value="math">Mathematics</SelectItem>
                    <SelectItem value="physics">Physics</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex bg-gray-100 rounded-lg p-1">
                  <Button variant="ghost" size="sm" className="bg-white shadow-sm">
                    Grid
                  </Button>
                  <Button variant="ghost" size="sm" className="text-gray-600">
                    List
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {coursesLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="h-48 bg-gray-200"></div>
                    <CardContent className="p-6">
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-6 bg-gray-200 rounded mb-2"></div>
                      <div className="h-16 bg-gray-200 rounded mb-4"></div>
                      <div className="flex justify-between">
                        <div className="h-4 bg-gray-200 rounded w-20"></div>
                        <div className="h-4 bg-gray-200 rounded w-16"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : courses.length === 0 ? (
                <div className="col-span-3 text-center py-12">
                  <p className="text-gray-500">No courses available</p>
                </div>
              ) : (
                courses.map((course: any) => (
                  <Card 
                    key={course.id} 
                    className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => navigateTo('semesters', course)}
                    data-testid={`card-course-${course.id}`}
                  >
                    <div className="h-48 bg-gradient-to-r from-blue-500 to-purple-600"></div>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="outline">{course.duration || "4 Years"}</Badge>
                        <span className="text-sm text-gray-500">{course.totalSemesters || 8} Semesters</span>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{course.name}</h3>
                      <p className="text-gray-600 text-sm mb-4">{course.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-sm text-gray-500">
                          <Users className="h-4 w-4 mr-1" />
                          <span>{course.studentsCount || 0} students</span>
                        </div>
                        <div className="flex items-center text-sm text-amber-600">
                          <Star className="h-4 w-4 mr-1 fill-current" />
                          <span>{course.rating ? (course.rating / 10).toFixed(1) : "4.8"}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}

        {/* Semesters View */}
        {state.view === 'semesters' && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{state.selectedCourse?.name}</h1>
                <p className="text-gray-600 mt-2">Choose a semester to view available books and resources</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {semestersLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <Card key={i} className="animate-pulse p-6">
                    <div className="w-12 h-12 bg-gray-200 rounded-lg mb-4"></div>
                    <div className="h-6 bg-gray-200 rounded mb-2"></div>
                    <div className="h-16 bg-gray-200 rounded mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded w-20"></div>
                  </Card>
                ))
              ) : semesters.length === 0 ? (
                <div className="col-span-4 text-center py-12">
                  <p className="text-gray-500">No semesters available for this course</p>
                </div>
              ) : (
                semesters.map((semester: any, index: number) => (
                  <Card 
                    key={semester.id}
                    className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => navigateTo('books', semester)}
                    data-testid={`card-semester-${semester.id}`}
                  >
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${
                      index % 4 === 0 ? 'bg-blue-100' : 
                      index % 4 === 1 ? 'bg-green-100' : 
                      index % 4 === 2 ? 'bg-purple-100' : 'bg-amber-100'
                    }`}>
                      <span className={`font-bold text-lg ${
                        index % 4 === 0 ? 'text-blue-600' : 
                        index % 4 === 1 ? 'text-green-600' : 
                        index % 4 === 2 ? 'text-purple-600' : 'text-amber-600'
                      }`}>
                        {semester.semesterNumber}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{semester.name}</h3>
                    <p className="text-gray-600 text-sm mb-4">{semester.description}</p>
                    <div className="flex items-center text-sm text-gray-500">
                      <Book className="h-4 w-4 mr-2" />
                      <span>{semester.booksCount || 0} Books</span>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}

        {/* Books View */}
        {state.view === 'books' && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{state.selectedSemester?.name} - {state.selectedCourse?.name}</h1>
                <p className="text-gray-600 mt-2">Select a book to view chapters and study materials</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {booksLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i} className="animate-pulse overflow-hidden">
                    <div className="h-4 bg-gray-200"></div>
                    <CardContent className="p-6">
                      <div className="flex justify-between mb-4">
                        <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                        <div className="h-6 w-20 bg-gray-200 rounded"></div>
                      </div>
                      <div className="h-6 bg-gray-200 rounded mb-2"></div>
                      <div className="h-16 bg-gray-200 rounded mb-4"></div>
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-200 rounded"></div>
                        <div className="h-4 bg-gray-200 rounded"></div>
                        <div className="h-4 bg-gray-200 rounded"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : books.length === 0 ? (
                <div className="col-span-3 text-center py-12">
                  <p className="text-gray-500">No books available for this semester</p>
                </div>
              ) : (
                books.map((book: any, index: number) => (
                  <Card 
                    key={book.id}
                    className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => navigateTo('chapters', book)}
                    data-testid={`card-book-${book.id}`}
                  >
                    <div className={`h-4 ${
                      index % 3 === 0 ? 'bg-gradient-to-r from-blue-500 to-purple-600' : 
                      index % 3 === 1 ? 'bg-gradient-to-r from-green-500 to-teal-600' : 
                      'bg-gradient-to-r from-purple-500 to-pink-600'
                    }`}></div>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                          index % 3 === 0 ? 'bg-blue-100' : 
                          index % 3 === 1 ? 'bg-green-100' : 'bg-purple-100'
                        }`}>
                          {index % 3 === 0 ? <Table className="h-6 w-6 text-blue-600" /> : 
                           index % 3 === 1 ? <Database className="h-6 w-6 text-green-600" /> : 
                           <Cpu className="h-6 w-6 text-purple-600" />}
                        </div>
                        {getStatusBadge(book.status)}
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{book.title}</h3>
                      <p className="text-gray-600 text-sm mb-4">{book.description}</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500">Chapters:</span>
                          <span className="font-medium">{book.chaptersCount || 0}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500">Author:</span>
                          <span className="font-medium">{book.author || "Unknown"}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500">Year:</span>
                          <span className="font-medium">{book.year || "2023"}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}

        {/* Chapters View */}
        {state.view === 'chapters' && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{state.selectedBook?.title}</h1>
                <p className="text-gray-600 mt-2">Select a chapter to view notes and download materials</p>
              </div>
              <Button className="bg-primary hover:bg-primary/90">
                <Download className="h-4 w-4 mr-2" />
                Download Full Book PDF
              </Button>
            </div>

            <div className="space-y-4">
              {chaptersLoading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <Card key={i} className="animate-pulse p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
                        <div>
                          <div className="h-6 bg-gray-200 rounded w-64 mb-2"></div>
                          <div className="h-4 bg-gray-200 rounded w-96"></div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="h-6 bg-gray-200 rounded w-20"></div>
                        <div className="h-8 bg-gray-200 rounded w-24"></div>
                        <div className="h-8 bg-gray-200 rounded w-16"></div>
                      </div>
                    </div>
                  </Card>
                ))
              ) : chapters.length === 0 ? (
                <Card className="p-6">
                  <div className="text-center text-gray-500">No chapters available for this book</div>
                </Card>
              ) : (
                chapters.map((chapter: any) => (
                  <Card 
                    key={chapter.id} 
                    className="p-6 hover:shadow-lg transition-shadow"
                    data-testid={`card-chapter-${chapter.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <span className="text-blue-600 font-bold text-sm">
                            {chapter.chapterNumber.toString().padStart(2, '0')}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{chapter.title}</h3>
                          <p className="text-gray-600 text-sm">{chapter.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        {getStatusBadge(chapter.status)}
                        {chapter.status !== 'locked' ? (
                          <>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => openChapterNotes(chapter)}
                              className="text-primary hover:text-primary/90"
                              data-testid={`button-view-notes-${chapter.id}`}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              View Notes
                            </Button>
                            {chapter.pdfUrl && (
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => window.open(chapter.pdfUrl, '_blank')}
                                className="text-gray-600 hover:text-gray-800"
                                data-testid={`button-download-pdf-${chapter.id}`}
                              >
                                <Download className="h-4 w-4 mr-1" />
                                PDF
                              </Button>
                            )}
                          </>
                        ) : (
                          <>
                            <Button variant="ghost" size="sm" disabled className="text-gray-400">
                              <Lock className="h-4 w-4 mr-1" />
                              View Notes
                            </Button>
                            <Button variant="ghost" size="sm" disabled className="text-gray-400">
                              <Download className="h-4 w-4 mr-1" />
                              PDF
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Chapter Notes Modal */}
      <ChapterNotesModal 
        chapter={state.selectedChapter}
        isOpen={showNotesModal}
        onClose={() => setShowNotesModal(false)}
      />
    </div>
  );
}
