import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TodoService } from '../services/todo.service';
import { Todo } from '../models/todo.model';

@Component({
  selector: 'app-todos',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './todos.component.html'
})
export class TodosComponent implements OnInit {

  todos: Todo[] = [];
  newTodo = '';

  constructor(private todoService: TodoService) {}

  ngOnInit() {
    this.todoService.getTodos().subscribe(data => {
      this.todos = data;
    });
  }

  add() {
    this.todoService.addTodo(this.newTodo);
    this.newTodo = '';
  }

  toggle(id: number) {
    this.todoService.toggleTodo(id);
  }
}
