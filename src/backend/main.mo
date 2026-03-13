import Map "mo:core/Map";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Array "mo:core/Array";

actor {
  type Todo = {
    id : Nat;
    text : Text;
    completed : Bool;
    timestamp : Int;
  };

  module Todo {
    public func compare(a : Todo, b : Todo) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  let todos = Map.empty<Nat, Todo>();
  var nextId = 0;

  public shared ({ caller }) func addTodo(text : Text) : async Nat {
    let id = nextId;
    let todo : Todo = {
      id;
      text;
      completed = false;
      timestamp = Time.now();
    };
    todos.add(id, todo);
    nextId += 1;
    id;
  };

  public query ({ caller }) func getTodos() : async [Todo] {
    todos.values().toArray().sort();
  };

  public shared ({ caller }) func toggleTodo(id : Nat) : async () {
    switch (todos.get(id)) {
      case (null) { Runtime.trap("Todo not found") };
      case (?todo) {
        let updatedTodo : Todo = {
          id = todo.id;
          text = todo.text;
          completed = not todo.completed;
          timestamp = todo.timestamp;
        };
        todos.add(id, updatedTodo);
      };
    };
  };

  public shared ({ caller }) func deleteTodo(id : Nat) : async () {
    if (not todos.containsKey(id)) {
      Runtime.trap("Todo not found");
    };
    todos.remove(id);
  };
};
