import AssignForm from "./AssignForm";
import CallForm from "./CallForm";
import ChildForm from "./ChildForm";
import DropForm from "./DropForm";
import LaterForm from "./LaterForm";
import LeadForm from "./LeadForm";

export const SHEETS = {
  call: { title: "Log a call", Form: CallForm },
  child: { title: "Add a child", Form: ChildForm },
  assign: { title: "Assign the lead", Form: AssignForm },
  later: { title: "Interested later", Form: LaterForm },
  edit: { title: "Edit the family", Form: LeadForm },
  drop: { title: "Drop the lead", Form: DropForm },
};
