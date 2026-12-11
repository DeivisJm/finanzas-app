
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createSlug } from "@/lib/slug";
import { createProjectSchema } from "@/validators/project-validator";
import { NextResponse } from "next/server";

/**
 * Returns projects with their standard and travel financial summaries.
 */
export async function GET() {
  try {
    const projects = await prisma.project.findMany({
      orderBy: {
        sortOrder: "asc",
      },
      include: {
        folders: {
          orderBy: [
            { createdAt: "asc" },
            { id: "asc" },
          ],
          select: {
            id: true,
            name: true,
            slug: true,
            color: true,
            icon: true,
            expenses: {
              where: {
                isPaid: false,
              },
              select: {
                amount: true,
              },
            },
            tripSettings: {
              select: {
                baseCurrencyCode: true,
                expenses: {
                  select: {
                    equivalentBaseAmount: true,
                  },
                },
              },
            },
            _count: {
              select: {
                expenses: true,
              },
            },
          },
        },
      },
    });

    const response = projects.map((project) => {
      const pendingExpenses = project.folders.flatMap(
        (folder) => folder.expenses,
      );

      const historicalExpenseCount =
        project.folders.reduce(
          (total, folder) =>
            total + folder._count.expenses,
          0,
        );

      const totalAmount = pendingExpenses.reduce(
        (total, expense) => total + expense.amount,
        0,
      );

      return {
        id: project.id,
        name: project.name,
        slug: project.slug,
        description: project.description,
        color: project.color,
        icon: project.icon,
        type: project.type,
        sortOrder: project.sortOrder,

        folders: project.folders.map((folder) => ({
          id: folder.id,
          name: folder.name,
          slug: folder.slug,
          color: folder.color,
          icon: folder.icon,

          totalAmount: folder.expenses.reduce(
            (sum, expense) => sum + expense.amount,
            0,
          ),

          tripExpenseCount:
            folder.tripSettings?.expenses.length ?? 0,

          tripTotalAmount:
            folder.tripSettings?.expenses.reduce(
              (sum, expense) =>
                sum + Number(expense.equivalentBaseAmount),
              0,
            ) ?? 0,

          tripCurrencyCode:
            folder.tripSettings?.baseCurrencyCode ?? null,
        })),

        folderCount: project.folders.length,
        expenseCount: historicalExpenseCount,
        totalAmount,
      };
    });

    return NextResponse.json(response);
  } catch (error: unknown) {
    console.error(
      "Failed to retrieve projects:",
      error,
    );

    return NextResponse.json(
      {
        message:
          "No fue posible obtener los proyectos.",
      },
      {
        status: 500,
      },
    );
  }
}

/**
 * Creates a project with its functional project type.
 */
export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    const validationResult =
      createProjectSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          message:
            validationResult.error.issues[0]?.message ??
            "La información del proyecto no es válida.",
        },
        {
          status: 400,
        },
      );
    }

    const {
      name,
      description,
      color,
      icon,
      type,
    } = validationResult.data;

    const slug = createSlug(name);

    if (!slug) {
      return NextResponse.json(
        {
          message:
            "No fue posible generar el identificador del proyecto.",
        },
        {
          status: 400,
        },
      );
    }

    const existingProject =
      await prisma.project.findUnique({
        where: {
          slug,
        },
        select: {
          id: true,
        },
      });

    if (existingProject) {
      return NextResponse.json(
        {
          message:
            "Ya existe un proyecto con ese nombre.",
        },
        {
          status: 409,
        },
      );
    }

    const lastProject =
      await prisma.project.findFirst({
        orderBy: {
          sortOrder: "desc",
        },
        select: {
          sortOrder: true,
        },
      });

    const project = await prisma.project.create({
      data: {
        name,
        slug,
        description: description || null,
        color,
        icon,
        type,
        sortOrder:
          (lastProject?.sortOrder ?? 0) + 1,
      },
    });

    revalidatePath("/", "layout");

    return NextResponse.json(
      {
        ...project,
        folders: [],
        folderCount: 0,
        expenseCount: 0,
        totalAmount: 0,
      },
      {
        status: 201,
      },
    );
  } catch (error: unknown) {
    console.error(
      "Failed to create project:",
      error,
    );

    return NextResponse.json(
      {
        message:
          "No fue posible crear el proyecto.",
      },
      {
        status: 500,
      },
    );
  }
}
