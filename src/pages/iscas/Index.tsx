import { Redirect, Route } from 'react-router-dom';
import { IonPage, IonRouterOutlet } from '@ionic/react';
import React, { useState, useEffect } from 'react';
import Show from './Show';
import Create from './Create';
import List from './List';

export default function PostRoutes() {

    useEffect(() => {
        console.log("foi")
    }, []);

    return (
        <IonPage>
            <Route exact path="/iscas">
                <List />
            </Route>
            <Route exact path="/iscas/show/:id">
                <Show />
            </Route>
            <Route exact path="/iscas/create">
                <Create />
            </Route>
        </IonPage>
    );
}