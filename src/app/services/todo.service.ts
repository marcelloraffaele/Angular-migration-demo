import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Todo } from '../models/todo.model';

@Injectable({ providedIn: 'root' })
export class TodoService {

  private todos$ = new BehaviorSubject<Todo[]>([
    { id: 1, title: 'Learn Angular 12', completed: false }
  ]);

  getTodos() {
    return this.todos$.asObservable();
  }

  addTodo(title: string) {
    const current = this.todos$.value;
    const newTodo: Todo = {
      id: current.length + 1,
      title,
      completed: false
    };
    this.todos$.next([...current, newTodo]);
  }

  toggleTodo(id: number) {
    const updated = this.todos$.value.map(t =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    this.todos$.next(updated);
  }
}
