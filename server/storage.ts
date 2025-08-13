import {
  users,
  stories,
  posts,
  courses,
  semesters,
  books,
  chapters,
  notifications,
  userProgress,
  type User,
  type UpsertUser,
  type Story,
  type InsertStory,
  type Post,
  type InsertPost,
  type Course,
  type InsertCourse,
  type Semester,
  type InsertSemester,
  type Book,
  type InsertBook,
  type Chapter,
  type InsertChapter,
  type Notification,
  type InsertNotification,
  type UserProgress,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, lt, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Story operations
  getActiveStories(): Promise<(Story & { user: User })[]>;
  createStory(story: InsertStory & { userId: string }): Promise<Story>;
  cleanupExpiredStories(): Promise<void>;

  // Post operations
  getAllPosts(): Promise<(Post & { user: User })[]>;
  createPost(post: InsertPost & { userId: string }): Promise<Post>;

  // Course operations
  getAllCourses(): Promise<Course[]>;
  getCourseById(id: string): Promise<Course | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: string, course: Partial<InsertCourse>): Promise<Course | undefined>;
  deleteCourse(id: string): Promise<boolean>;

  // Semester operations
  getSemestersByCourse(courseId: string): Promise<Semester[]>;
  getSemesterById(id: string): Promise<Semester | undefined>;
  createSemester(semester: InsertSemester): Promise<Semester>;
  updateSemester(id: string, semester: Partial<InsertSemester>): Promise<Semester | undefined>;
  deleteSemester(id: string): Promise<boolean>;

  // Book operations
  getBooksBySemester(semesterId: string): Promise<Book[]>;
  getBookById(id: string): Promise<Book | undefined>;
  createBook(book: InsertBook): Promise<Book>;
  updateBook(id: string, book: Partial<InsertBook>): Promise<Book | undefined>;
  deleteBook(id: string): Promise<boolean>;

  // Chapter operations
  getChaptersByBook(bookId: string): Promise<Chapter[]>;
  getChapterById(id: string): Promise<Chapter | undefined>;
  createChapter(chapter: InsertChapter): Promise<Chapter>;
  updateChapter(id: string, chapter: Partial<InsertChapter>): Promise<Chapter | undefined>;
  deleteChapter(id: string): Promise<boolean>;

  // Notification operations
  getUserNotifications(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification & { userId: string }): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<boolean>;

  // User progress operations
  getUserProgress(userId: string, chapterId: string): Promise<UserProgress | undefined>;
  updateUserProgress(userId: string, chapterId: string, progressPercent: number, status: string): Promise<UserProgress>;

  // Admin operations
  getAllUsers(): Promise<User[]>;
  deleteUser(id: string): Promise<boolean>;
  updateUserRole(id: string, role: 'student' | 'admin' | 'teacher'): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Story operations
  async getActiveStories(): Promise<(Story & { user: User })[]> {
    const result = await db
      .select({
        story: stories,
        user: users,
      })
      .from(stories)
      .innerJoin(users, eq(stories.userId, users.id))
      .where(
        and(
          lt(stories.expiresAt, new Date(Date.now() + 24 * 60 * 60 * 1000)),
          eq(sql`${stories.expiresAt} > NOW()`, true)
        )
      )
      .orderBy(desc(stories.createdAt));

    return result.map(({ story, user }) => ({ ...story, user }));
  }

  async createStory(storyData: InsertStory & { userId: string }): Promise<Story> {
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now
    const [story] = await db
      .insert(stories)
      .values({ ...storyData, expiresAt })
      .returning();
    return story;
  }

  async cleanupExpiredStories(): Promise<void> {
    await db.delete(stories).where(lt(stories.expiresAt, new Date()));
  }

  // Post operations
  async getAllPosts(): Promise<(Post & { user: User })[]> {
    const result = await db
      .select({
        post: posts,
        user: users,
      })
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .orderBy(desc(posts.createdAt));

    return result.map(({ post, user }) => ({ ...post, user }));
  }

  async createPost(postData: InsertPost & { userId: string }): Promise<Post> {
    const [post] = await db.insert(posts).values(postData).returning();
    return post;
  }

  // Course operations
  async getAllCourses(): Promise<Course[]> {
    return await db.select().from(courses).orderBy(courses.name);
  }

  async getCourseById(id: string): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course;
  }

  async createCourse(courseData: InsertCourse): Promise<Course> {
    const [course] = await db.insert(courses).values(courseData).returning();
    return course;
  }

  async updateCourse(id: string, courseData: Partial<InsertCourse>): Promise<Course | undefined> {
    const [course] = await db
      .update(courses)
      .set({ ...courseData, updatedAt: new Date() })
      .where(eq(courses.id, id))
      .returning();
    return course;
  }

  async deleteCourse(id: string): Promise<boolean> {
    const result = await db.delete(courses).where(eq(courses.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Semester operations
  async getSemestersByCourse(courseId: string): Promise<Semester[]> {
    return await db
      .select()
      .from(semesters)
      .where(eq(semesters.courseId, courseId))
      .orderBy(semesters.semesterNumber);
  }

  async getSemesterById(id: string): Promise<Semester | undefined> {
    const [semester] = await db.select().from(semesters).where(eq(semesters.id, id));
    return semester;
  }

  async createSemester(semesterData: InsertSemester): Promise<Semester> {
    const [semester] = await db.insert(semesters).values(semesterData).returning();
    return semester;
  }

  async updateSemester(id: string, semesterData: Partial<InsertSemester>): Promise<Semester | undefined> {
    const [semester] = await db
      .update(semesters)
      .set({ ...semesterData, updatedAt: new Date() })
      .where(eq(semesters.id, id))
      .returning();
    return semester;
  }

  async deleteSemester(id: string): Promise<boolean> {
    const result = await db.delete(semesters).where(eq(semesters.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Book operations
  async getBooksBySemester(semesterId: string): Promise<Book[]> {
    return await db
      .select()
      .from(books)
      .where(eq(books.semesterId, semesterId))
      .orderBy(books.title);
  }

  async getBookById(id: string): Promise<Book | undefined> {
    const [book] = await db.select().from(books).where(eq(books.id, id));
    return book;
  }

  async createBook(bookData: InsertBook): Promise<Book> {
    const [book] = await db.insert(books).values(bookData).returning();
    return book;
  }

  async updateBook(id: string, bookData: Partial<InsertBook>): Promise<Book | undefined> {
    const [book] = await db
      .update(books)
      .set({ ...bookData, updatedAt: new Date() })
      .where(eq(books.id, id))
      .returning();
    return book;
  }

  async deleteBook(id: string): Promise<boolean> {
    const result = await db.delete(books).where(eq(books.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Chapter operations
  async getChaptersByBook(bookId: string): Promise<Chapter[]> {
    return await db
      .select()
      .from(chapters)
      .where(eq(chapters.bookId, bookId))
      .orderBy(chapters.chapterNumber);
  }

  async getChapterById(id: string): Promise<Chapter | undefined> {
    const [chapter] = await db.select().from(chapters).where(eq(chapters.id, id));
    return chapter;
  }

  async createChapter(chapterData: InsertChapter): Promise<Chapter> {
    const [chapter] = await db.insert(chapters).values(chapterData).returning();
    return chapter;
  }

  async updateChapter(id: string, chapterData: Partial<InsertChapter>): Promise<Chapter | undefined> {
    const [chapter] = await db
      .update(chapters)
      .set({ ...chapterData, updatedAt: new Date() })
      .where(eq(chapters.id, id))
      .returning();
    return chapter;
  }

  async deleteChapter(id: string): Promise<boolean> {
    const result = await db.delete(chapters).where(eq(chapters.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Notification operations
  async getUserNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async createNotification(notificationData: InsertNotification & { userId: string }): Promise<Notification> {
    const [notification] = await db.insert(notifications).values(notificationData).returning();
    return notification;
  }

  async markNotificationAsRead(id: string): Promise<boolean> {
    const result = await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // User progress operations
  async getUserProgress(userId: string, chapterId: string): Promise<UserProgress | undefined> {
    const [progress] = await db
      .select()
      .from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.chapterId, chapterId)));
    return progress;
  }

  async updateUserProgress(userId: string, chapterId: string, progressPercent: number, status: string): Promise<UserProgress> {
    const existing = await this.getUserProgress(userId, chapterId);
    
    if (existing) {
      const [updated] = await db
        .update(userProgress)
        .set({
          progressPercent,
          status,
          lastAccessed: new Date(),
          updatedAt: new Date(),
        })
        .where(and(eq(userProgress.userId, userId), eq(userProgress.chapterId, chapterId)))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(userProgress)
        .values({
          userId,
          chapterId,
          progressPercent,
          status,
          lastAccessed: new Date(),
        })
        .returning();
      return created;
    }
  }

  // Admin operations
  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.createdAt);
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async updateUserRole(id: string, role: 'student' | 'admin' | 'teacher'): Promise<boolean> {
    const result = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, id));
    return (result.rowCount ?? 0) > 0;
  }
}

export const storage = new DatabaseStorage();
