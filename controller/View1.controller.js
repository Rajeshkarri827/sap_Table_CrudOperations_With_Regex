sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment"
], function (Controller, MessageToast, MessageBox, Fragment) {
    "use strict";

    return Controller.extend("naruto.crudoperations.controller.View1", {

        // onDeletePress: function () {
        //     var oTable = this.byId("itemTable");
        //     var oModel = this.getView().getModel();
        //     var oSelected = oTable.getSelectedItem();

        //     if (!oSelected) {
        //         MessageToast.show("Please select a product to delete!");
        //         return;
        //     }

        //     var sPath = oSelected.getBindingContext().getPath();
        //     var sProductName = oSelected.getBindingContext().getProperty("Name");

        //     MessageBox.warning(
        //         `Are you sure you want to delete the product "${sProductName}"?`,
        //         {
        //             title: "Confirm Deletion",
        //             actions: [MessageBox.Action.YES, MessageBox.Action.NO],
        //             onClose: function (sAction) {
        //                 if (sAction === MessageBox.Action.YES) {
        //                     oModel.remove(sPath, {
        //                         success: function () {
        //                             MessageToast.show("Product deleted successfully!");
        //                             oModel.refresh(true);
        //                         },
        //                         error: function () {
        //                             MessageToast.show("Error deleting product!");
        //                         }
        //                     });
        //                 }
        //             }
        //         }
        //     );
        // },
        onDeletePress: function (oEvent) {

            var oItem = oEvent.getSource().getParent();  
            var oContext = oItem.getBindingContext();    
            var oModel = this.getView().getModel();

            var sPath = oContext.getPath();
            var sProductID = oContext.getProperty("ID");

            MessageBox.warning(
                `Are you sure you want to delete the product "${sProductID}"?`,
                {
                    title: "Confirm Deletion",
                    actions: [MessageBox.Action.YES, MessageBox.Action.NO],
                    onClose: function (sAction) {
                        if (sAction === MessageBox.Action.YES) {
                            oModel.remove(sPath, {
                                success: function () {
                                    MessageToast.show("Product deleted successfully!");
                                    oModel.refresh(true);
                                },
                                error: function () {
                                    MessageToast.show("Error deleting product!");
                                }
                            });
                        }
                    }
                }
            );
        },
        onEditPress: function () {
            var oTable = this.byId("itemTable");
            var oSelectedItem = oTable.getSelectedItem();

            if (!oSelectedItem) {
                MessageToast.show("Please select an item to edit.");
                return;
            }

            var oBindingContext = oSelectedItem.getBindingContext();
            var oView = this.getView();

            if (!this._oEditDialog) {
                Fragment.load({
                    id: oView.getId(),
                    name: "naruto.crudoperations.fragments.editDialog",
                    controller: this
                }).then(function (oDialog) {
                    this._oEditDialog = oDialog;
                    oView.addDependent(oDialog);
                    oDialog.setBindingContext(oBindingContext);
                    oDialog.open();
                }.bind(this));
            } else {
                this._oEditDialog.setBindingContext(oBindingContext);
                this._oEditDialog.open();
            }
        },

        onEditSave: function () {
            var oModel = this.getView().getModel();
            var oDialog = this._oEditDialog;
            var oContext = oDialog.getBindingContext();
            var sPath = oContext.getPath();

            var sName = this.byId("editName").getValue();
            var sDesc = this.byId("editDesc").getValue();
            var sPrice = this.byId("editPrice").getValue();
            var sRating = this.byId("editRating").getValue();

            var oUpdatedData = {
                "Name": sName,
                "Description": sDesc,
                "Price": sPrice,
                "Rating": sRating
            };

            oModel.update(sPath, oUpdatedData, {
                success: function () {
                    MessageToast.show("Product updated successfully!");
                    oModel.refresh(true);
                },
                error: function () {
                    MessageToast.show("Error updating product!");
                }
            });

            oDialog.close();
        },

        onCreatePress: function () {
            var oView = this.getView();

            if (!this._oCreateDialog) {
                Fragment.load({
                    id: oView.getId(),
                    name: "naruto.crudoperations.fragments.createDialog",
                    controller: this
                }).then(function (oDialog) {
                    this._oCreateDialog = oDialog;
                    oView.addDependent(oDialog);
                    oDialog.open();
                }.bind(this));
            } else {
                this._oCreateDialog.open();
            }
        },

        onCreateSave: function () {
            var oModel = this.getView().getModel();

            var sId = this.byId("createId").getValue();
            var sName = this.byId("createName").getValue();
            var sDesc = this.byId("createDesc").getValue();
            var sPrice = this.byId("createPrice").getValue();
            var sRating = this.byId("createRating").getValue();
            var sReleaseDate = this.byId("DP1").getDateValue();

            if (!sId || !sName || !sDesc || !sPrice || !sRating || !sReleaseDate) {
                MessageToast.show("Please fill all fields!");
                return;
            }

            var oNewProduct = {
                "ID": sId,
                "Name": sName,
                "Description": sDesc,
                "ReleaseDate": sReleaseDate,
                "Rating": sRating,
                "Price": sPrice
            };

            oModel.create("/Products", oNewProduct, {
                success: function () {
                    MessageToast.show("Product created successfully!");
                    oModel.refresh(true);
                },
                error: function () {
                    MessageToast.show("Error creating product!");
                }
            });

            this._oCreateDialog.close();
        },

        onDialogCancel: function (oEvent) {
            oEvent.getSource().getParent().close();
        },

        onPriceChange:function (oEvent){
            var oInput = oEvent.getSource();
            var sValue = oInput.getValue();
            var regex = /^\d+(\.\d{0,2})?$/;
            if (!regex.test(sValue) && sValue !== "") {
            oInput.setValueState("Error");
            oInput.setValueStateText("Only 2 digits allowed after decimal");
        } 
        else {
            oInput.setValueState("None");
       }
        },
        onIdChange: function (oEvent) {
            var oInput = oEvent.getSource();
            var sValue = oInput.getValue();
            var regex = /^[A-Za-z0-9]+$/;

            if (!sValue) {
                oInput.setValueState("Error");
                oInput.setValueStateText("ID cannot be empty");
                return;
            }

            if (!regex.test(sValue)) {
                oInput.setValueState("Error");
                oInput.setValueStateText("Only letters and numbers are allowed");
            } else {
                oInput.setValueState("None");
            }
        },

        onRatingChange: function (oEvent) {
        var oInput = oEvent.getSource();
        var sValue = oInput.getValue();

        var iValue = parseInt(sValue, 10);

        if (sValue === "") {
            oInput.setValueState("None");
            return;
        }

        if (isNaN(iValue) || iValue < 1 || iValue > 5) {
            oInput.setValueState("Error");
            oInput.setValueStateText("Rating must be between 1 and 5");
        }   else {
        oInput.setValueState("None");
        }
    },

   onFieldChange: function (oEvent) {

    
    // // Method1
    // var oInput = oEvent.getSource();
    // var sValue = oInput.getValue().trim();
    // var oView = this.getView();
    // var sInputId = oInput.getId().split("--").pop(); 

    // if (sInPut === "quality" && !sValue) {
    //     oInput.setValueState("Error");
    //     oInput.setValueStateText("Please fill the Quality field");
    //     return;
    // } else if (sInputId === "efficiency" && !sValue) {
    //     oInput.setValueState("Error");
    //     oInput.setValueStateText("Please fill the Efficiency field");
    //     return;
    // } else if (sInputId === "teamwork" && !sValue) {
    //     oInput.setValueState("Error");
    //     oInput.setValueStateText("Please fill the Teamwork field");
    //     return;
    // } else {
    //     oInput.setValueState("None");
    // }

    // if (sInputId === "quality" || sInputId === "efficiency" || sInputId === "teamwork") {
    //     if (sValue && (isNaN(sValue) || sValue < 1 || sValue > 100)) {
    //         oInput.setValueState("Error");
    //         oInput.setValueStateText("Value must be between 1 and 100");
    //         return;
    //     } else {
    //         oInput.setValueState("None");
    //     }
    // }

    // Method2
     var sinPut=this.byId(oEvent.getParameter("id"));
     var sinputValue=sinPut.getValue();

     if (sinputValue > 100 || sinputValue < 0 ){
        sinPut.setValueState("Error");
        sinPut.setValueStateText("Enter Value between 0 and 100");
     }
     else{
        sinPut.setValueState("None");
     }

        var iQuality = parseInt(this.getView().byId("quality").getValue()) || 0;
        var iEfficiency = parseInt(this.getView().byId("efficiency").getValue()) || 0;
        var iTeamwork = parseInt(this.getView().byId("teamwork").getValue()) || 0;

        var iTotal = iQuality + iEfficiency + iTeamwork;
        this.getView().byId("total").setValue(iTotal);
    },

    onSaveEvaluation: function () {
        var oView = this.getView();
        var iTotal = parseInt(oView.byId("total").getValue()) || 0;

        if (iTotal > 100 || iTotal <=0) {
        oView.byId("total").setValueState("Error");
        oView.byId("total").setValueStateText("Total cannot be lessthan or equal to 0 or exceed 100");
        sap.m.MessageToast.show("Error:Total cannot be lessthan or equal to 0 or exceed 100 ");
            } else {
                oView.byId("total").setValueState("None");
                sap.m.MessageToast.show("Data saved successfully!");
            }
    },

    onSubmitEvaluation: function () {
    var oView = this.getView();
    var iTotal = parseInt(oView.byId("total").getValue()) || 0;

    if (iTotal <= 0) {
        oView.byId("total").setValueState("Error");
        oView.byId("total").setValueStateText("Error Submitting");
        sap.m.MessageToast.show("Error: Cannot submit Empty Fields");
    } else {
        oView.byId("total").setValueState("None");
        sap.m.MessageToast.show("Form submitted successfully!");
    }
}


    });
});
