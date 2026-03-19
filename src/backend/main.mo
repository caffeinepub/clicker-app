import Map "mo:core/Map";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Array "mo:core/Array";

actor {
  type ButtonId = Text;

  type Button = {
    name : Text;
    var count : Nat;
    var lastClicked : Time.Time;
  };

  module Button {
    public func compare(a : (ButtonId, Button), b : (ButtonId, Button)) : Order.Order {
      Text.compare(a.0, b.0);
    };
  };

  let buttons = Map.empty<ButtonId, Button>();

  public shared ({ caller }) func createButton(id : ButtonId, name : Text) : async () {
    if (buttons.containsKey(id)) {
      Runtime.trap("Button with this ID already exists");
    };

    let newButton = {
      name;
      var count = 0;
      var lastClicked = Time.now();
    };

    buttons.add(id, newButton);
  };

  public shared ({ caller }) func incrementButton(id : ButtonId) : async () {
    switch (buttons.get(id)) {
      case (null) { Runtime.trap("Button not found") };
      case (?button) {
        button.count += 1;
        button.lastClicked := Time.now();
      };
    };
  };

  public shared ({ caller }) func deleteButton(id : ButtonId) : async () {
    if (buttons.containsKey(id)) {
      buttons.remove(id);
    } else {
      Runtime.trap("Button not found");
    };
  };

  public query ({ caller }) func listButtons() : async [(ButtonId, { name : Text; count : Nat; lastClicked : Time.Time })] {
    buttons.entries().toArray().sort().map(
      func((id, button)) {
        (
          id,
          {
            name = button.name;
            count = button.count;
            lastClicked = button.lastClicked;
          },
        );
      }
    );
  };
};
