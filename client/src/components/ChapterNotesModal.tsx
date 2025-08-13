import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Download, X, BookOpen, Clock, User } from "lucide-react";

interface ChapterNotesModalProps {
  chapter?: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function ChapterNotesModal({ chapter, isOpen, onClose }: ChapterNotesModalProps) {
  if (!chapter) return null;

  const handleDownloadPDF = () => {
    if (chapter.pdfUrl) {
      window.open(chapter.pdfUrl, '_blank');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full max-h-[90vh] overflow-hidden p-0">
        {/* Header */}
        <DialogHeader className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <DialogTitle className="text-xl font-bold text-gray-900 mb-2">
                {chapter.title}
              </DialogTitle>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <div className="flex items-center">
                  <BookOpen className="h-4 w-4 mr-1" />
                  <span>Chapter {chapter.chapterNumber}</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-1" />
                  <span>15 min read</span>
                </div>
                <Badge variant="outline" className="text-xs">
                  {chapter.status === 'completed' ? 'Completed' : 
                   chapter.status === 'in_progress' ? 'In Progress' : 'Not Started'}
                </Badge>
              </div>
            </div>
            <div className="flex items-center space-x-3 ml-4">
              {chapter.pdfUrl && (
                <Button 
                  onClick={handleDownloadPDF}
                  className="bg-primary hover:bg-primary/90"
                  data-testid="button-download-chapter-pdf"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download PDF
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        {/* Content */}
        <ScrollArea className="flex-1 p-6">
          <div className="prose max-w-none">
            {chapter.content ? (
              <div 
                dangerouslySetInnerHTML={{ __html: chapter.content }}
                className="text-gray-700 leading-relaxed"
              />
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Chapter Overview</h3>
                  <p className="text-gray-700 mb-4">
                    {chapter.description || "This chapter covers fundamental concepts and provides a foundation for understanding more complex topics."}
                  </p>
                </div>
                
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-3">Key Topics Covered:</h4>
                  <ul className="list-disc list-inside text-gray-700 space-y-2 mb-4">
                    <li>Introduction to core concepts</li>
                    <li>Theoretical foundations</li>
                    <li>Practical applications</li>
                    <li>Real-world examples</li>
                    <li>Best practices and implementation</li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-3">Learning Objectives:</h4>
                  <p className="text-gray-700 mb-4">
                    By the end of this chapter, you will understand the importance of these concepts, 
                    be able to analyze different approaches, and apply appropriate solutions for 
                    specific problem scenarios.
                  </p>
                </div>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <h5 className="font-semibold text-blue-900 mb-2 flex items-center">
                    💡 Important Note:
                  </h5>
                  <p className="text-blue-800 text-sm">
                    Understanding these fundamental concepts is crucial for mastering advanced topics 
                    and solving complex problems in this subject area.
                  </p>
                </div>

                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-3">Additional Resources:</h4>
                  <ul className="space-y-2">
                    <li>
                      <a href="#" className="text-primary hover:text-primary text-sm">
                        📖 Supplementary Reading Material
                      </a>
                    </li>
                    <li>
                      <a href="#" className="text-primary hover:text-primary text-sm">
                        🎥 Video Lectures and Examples
                      </a>
                    </li>
                    <li>
                      <a href="#" className="text-primary hover:text-primary text-sm">
                        💻 Interactive Exercises and Quizzes
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center space-x-4">
              <span>Last updated: {new Date().toLocaleDateString()}</span>
              <span>•</span>
              <span>Version 1.0</span>
            </div>
            <div className="flex items-center space-x-2">
              <span>Was this helpful?</span>
              <Button variant="ghost" size="sm" className="text-green-600 hover:text-green-700">
                👍 Yes
              </Button>
              <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                👎 No
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
