
import React from 'react';
import { Task, Company } from '../types';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  AlertCircle, 
  Trash2, 
  Pencil, 
  Plus, 
  ListTodo,
  Building2,
  Calendar
} from 'lucide-react';

interface TasksListProps {
  tasks: Task[];
  companies: Company[];
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onToggleStatus: (id: string) => void;
  t: any;
}

export const TasksList: React.FC<TasksListProps> = ({ 
  tasks, 
  companies, 
  onAddTask, 
  onEditTask, 
  onDeleteTask, 
  onToggleStatus, 
  t 
}) => {
  
  const getPriorityBadge = (priority: string) => {
    switch(priority) {
      case 'high':
        return <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded text-[10px] font-bold">{t.priorityHigh}</span>;
      case 'medium':
        return <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded text-[10px] font-bold">{t.priorityMedium}</span>;
      default:
        return <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold">{t.priorityLow}</span>;
    }
  };

  const getCompanyName = (id?: string) => {
    if (!id) return null;
    return companies.find(c => c.id === id)?.name;
  };

  return (
    <div className="animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t.tasksTitle}</h1>
          <p className="text-gray-500">{t.tasksSubtitle}</p>
        </div>
        <button 
          onClick={onAddTask}
          className="bg-gray-900 hover:bg-black text-white px-6 py-2.5 rounded-lg shadow-md flex items-center gap-2 transition-all font-medium"
        >
          <Plus size={20} />
          {t.addTask}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {tasks.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {tasks.map(task => (
              <div key={task.id} className={`p-5 flex items-start gap-4 transition-colors group ${task.status === 'completed' ? 'bg-gray-50/50' : 'hover:bg-gray-50'}`}>
                <button 
                  onClick={() => onToggleStatus(task.id)}
                  className={`mt-1 flex-shrink-0 transition-colors ${task.status === 'completed' ? 'text-green-500' : 'text-gray-300 hover:text-primary'}`}
                >
                  {task.status === 'completed' ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className={`font-bold text-lg truncate ${task.status === 'completed' ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                      {task.title}
                    </h3>
                    {getPriorityBadge(task.priority)}
                  </div>
                  
                  <p className={`text-sm mb-3 ${task.status === 'completed' ? 'text-gray-400' : 'text-gray-600'}`}>
                    {task.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <div className="flex items-center gap-1.5 text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      <Calendar size={14} />
                      <span dir="ltr">{task.dueDate}</span>
                    </div>
                    
                    {task.companyId && (
                      <div className="flex items-center gap-1.5 text-primary bg-primary/5 px-2 py-1 rounded">
                        <Building2 size={14} />
                        <span>{getCompanyName(task.companyId)}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => onEditTask(task)}
                    className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                    title={t.edit}
                  >
                    <Pencil size={18} />
                  </button>
                  <button 
                    onClick={() => onDeleteTask(task.id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    title={t.delete}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-gray-400">
             <ListTodo size={64} className="mx-auto mb-4 opacity-10" />
             <p className="text-lg font-medium">{t.noTasks}</p>
          </div>
        )}
      </div>
    </div>
  );
};
