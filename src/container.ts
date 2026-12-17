import { TaskRepository } from "./repositories/task.repository";
import { TaskService } from "./services/task.service";
import { TaskController } from "./controllers/task.controller";

// 1. Create Repository
const taskRepository = new TaskRepository();

// 2. Inject Repository into Service
const taskService = new TaskService(taskRepository);

// 3. Inject Service into Controller
const taskController = new TaskController(taskService);

export { taskRepository, taskService, taskController };
