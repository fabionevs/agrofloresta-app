import { Redirect, Route } from 'react-router-dom';
import { IonPage, IonRouterOutlet } from '@ionic/react';
import React, { useState, useEffect } from 'react';
import Create from './CreateApiary';
import List from './List';

export default function Index() {

    useEffect(() => {
        console.log("foi")
    }, []);

    return (
        <IonPage>
            <Route exact path="/apiaries">
                <List />
            </Route>
            <Route exact path="/apiaries/create">
                <Create />
            </Route>
        </IonPage>
    );
}