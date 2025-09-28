from graphviz import Digraph

# Create ER diagram
er = Digraph("ERD", format="png")
er.attr(rankdir="LR")

# Entities
er.node("Customer", "Customer\n(Customer_ID, Name(c), Email, Phone{m}, Address)", shape="box")
er.node("Restaurant", "Restaurant\n(Restaurant_ID, Name, Location, Rating[d])", shape="box")
er.node("MenuItem", "Menu_Item (Weak)\n(Item_ID, Name, Price)", shape="box")
er.node("Order", "Order\n(Order_ID, Order_Date, Total_Amount[d])", shape="box")
er.node("DeliveryPerson", "Delivery_Person\n(DP_ID, Name, Phone)", shape="box")

# Relationships
er.node("Places", "Places", shape="diamond")
er.node("Offers", "Offers", shape="diamond")
er.node("Contains", "Contains\n(Quantity)", shape="diamond")
er.node("Delivers", "Delivers", shape="diamond")
er.node("Rates", "Rates\n(Rating_Value)", shape="diamond")

# Connections
er.edge("Customer", "Places", label="1")
er.edge("Places", "Order", label="N (Total)")

er.edge("Restaurant", "Offers", label="1")
er.edge("Offers", "MenuItem", label="N (Total, Weak)")

er.edge("Order", "Contains", label="M")
er.edge("Contains", "MenuItem", label="N")

er.edge("DeliveryPerson", "Delivers", label="1")
er.edge("Delivers", "Order", label="N (Partial)")

er.edge("Customer", "Rates", label="1")
er.edge("Rates", "Restaurant", label="N")

# Save ER diagram
output_path = "/mnt/data/er_diagram_food_delivery_final"
er.render(output_path)

output_path + ".png"
